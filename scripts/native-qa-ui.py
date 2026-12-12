"""DEP-053: bounded actual Android interactions, using observed native nodes."""
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path('.local/native-qa')
OUT = ROOT / 'evidence'
APP = 'com.africmade.qa'
OUT.mkdir(parents=True, exist_ok=True)
fixture = json.loads((ROOT / 'fixture.json').read_text())
steps = []
started = time.monotonic()


def run(args, timeout=30, binary=False):
    return subprocess.run(args, check=True, capture_output=True, timeout=timeout,
                          text=not binary).stdout


def adb(*args, **kwargs):
    return run(['adb', '-s', os.environ.get('ANDROID_SERIAL', 'emulator-5554'), *args], **kwargs)


class UiHierarchyNotReady(RuntimeError):
    pass


def public_crash_summary(logs):
    # Public artifacts contain identifiers only. Messages and raw log lines may
    # include runtime URLs, fixture data or credentials and stay runner-local.
    lines = logs.splitlines()
    fatal_at = next((i for i in range(len(lines) - 1, -1, -1)
                     if 'FATAL EXCEPTION' in lines[i]), None)
    window = (lines[max(0, fatal_at - 60):fatal_at + 80] if fatal_at is not None
              else lines[-120:])
    processes = []
    exception_types = []
    stack_methods = []

    def keep_unique(values, value, limit):
        if value not in values and len(value) <= 120 and len(values) < limit:
            values.append(value)

    known_processes = {APP: 'qa-app', 'com.android.commands.uiautomator': 'uiautomator',
                       'com.android.systemui': 'system-ui'}
    for line in window:
        process = re.search(r'\bProcess:\s*([A-Za-z_][A-Za-z0-9_.]*),\s*PID:\s*\d+', line)
        if process:
            keep_unique(processes, known_processes.get(process.group(1), 'other'), 4)
        for match in re.finditer(r'\b((?:[A-Za-z_$][A-Za-z0-9_$]*\.)*'
                                 r'[A-Za-z_$][A-Za-z0-9_$]*(?:Exception|Error)):', line):
            keep_unique(exception_types, match.group(1), 8)
        for match in re.finditer(r'\bat\s+([A-Za-z_$][A-Za-z0-9_.$]*)\(', line):
            keep_unique(stack_methods, match.group(1), 16)
    return {'fatalException': fatal_at is not None, 'fatalProcesses': processes,
            'exceptionTypes': exception_types, 'stackMethods': stack_methods,
            'logLinesExamined': len(lines)}


def tree():
    try:
        # A busy launch/bundle can return success without writing a hierarchy.
        # Clear our previous dump so it can never masquerade as current state.
        adb('shell', 'rm', '-f', '/sdcard/africmade-qa.xml')
        adb('shell', 'uiautomator', 'dump', '/sdcard/africmade-qa.xml', timeout=20)
        source = adb('shell', 'cat', '/sdcard/africmade-qa.xml')
    except subprocess.CalledProcessError as error:
        detail = (error.stdout or '') + (error.stderr or '')
        if 'No such file' in detail or 'idle state' in detail:
            raise UiHierarchyNotReady('Android is still preparing its current UI hierarchy') from error
        raise
    (ROOT / 'current.xml').write_text(source)
    return ET.fromstring(source)


def bounds(node):
    values = [int(v) for v in re.findall(r'\d+', node.get('bounds', ''))]
    return values if len(values) == 4 else [0, 0, 0, 0]


def covered_by_inquiry_dock(node, hierarchy):
    """A visible accessibility node can still sit behind the fixed action dock."""
    x1, y1, x2, y2 = bounds(node)
    center_x, center_y = (x1 + x2) // 2, (y1 + y2) // 2
    for other in hierarchy.iter('node'):
        # Android may expose either bare React testIDs or qualified resource IDs.
        identity = other.get('resource-id', '').split(':id/')[-1]
        if other is node or identity != 'public-inquiry-list':
            continue
        left, top, right, bottom = bounds(other)
        if left <= center_x < right and top <= center_y < bottom:
            return True
    return False


def find(label, timeout=40, scroll=False, widget=None, for_tap=False, resource_prefix=None):
    deadline = time.monotonic() + timeout
    swipes = 0
    while time.monotonic() < deadline:
        try:
            nodes = tree()
        except UiHierarchyNotReady:
            time.sleep(1)
            continue
        matches = [n for n in nodes.iter('node') if
                   (n.get('resource-id', '').split(':id/')[-1].startswith(resource_prefix)
                    if resource_prefix is not None else label in (n.get('text'), n.get('content-desc')))
                   and n.get('enabled') == 'true' and bounds(n)[2] > bounds(n)[0] and bounds(n)[3] - bounds(n)[1] > 1
                   and (widget is None or n.get('class') == widget)
                   and (not for_tap or not covered_by_inquiry_dock(n, nodes))]
        if matches:
            matches.sort(key=lambda n: n.get('clickable') != 'true')
            return matches[0]
        if scroll and swipes < 8:
            size = re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1]
            width, height = map(int, size)
            adb('shell', 'input', 'swipe', str(width // 2), str(int(height * .72)),
                str(width // 2), str(int(height * .32)), '350')
            swipes += 1
        time.sleep(1)
    raise AssertionError('Missing native control: ' + label)


def tap(label, **kwargs):
    x1, y1, x2, y2 = bounds(find(label, for_tap=True, **kwargs))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))


def dismiss_keyboard():
    # A swipe through the IME types suggestions instead of scrolling the form.
    # Send Back only when Android reports a visible keyboard, not unconditionally.
    state = adb('shell', 'dumpsys', 'input_method')
    if re.search(r'\bmInputShown=true\b', state):
        adb('shell', 'input', 'keyevent', '4')


def type_into(label, text):
    dismiss_keyboard()
    tap(label, scroll=True, widget='android.widget.EditText')
    # Synthetic ASCII fixture values only; quote for the Android shell as well.
    if not re.fullmatch(r'[A-Za-z0-9 +.-]+', text):
        raise AssertionError('Unsupported fixture input')
    adb('shell', 'input', 'text', shlex.quote(text.replace(' ', '%s')))


def capture(name):
    (OUT / (name + '.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    (OUT / (name + '.xml')).write_text(ET.tostring(tree(), encoding='unicode'))
    steps.append({'step': name, 'elapsedSeconds': round(time.monotonic() - started, 1)})


def send_saved_inquiry(business):
    find(business)
    find('Example business · Practice inquiry')
    tap('Send to business inboxes', scroll=True)
    type_into('Your name', 'NativeQA')
    type_into('Phone number', '+447700900999')
    capture('07-inquiry-keyboard')
    dismiss_keyboard()
    tap('Send to business inboxes', scroll=True)
    find('Practice inquiry sent to ' + business + '.', timeout=60)
    find('Continue browsing')
    capture('08-inquiry-received')


def visit_featured_sponsor(business_id, business_name):
    tap('Featured')
    find('Next sponsor', scroll=True)
    if any('Pause sponsors' in (node.get('text'), node.get('content-desc'))
           for node in tree().iter('node')):
        tap('Pause sponsors')
    # Seeing carousel controls does not prove the card below them is on screen.
    # UIAutomator omits fully clipped cards, so settle an actual card first.
    find('Sponsored showroom', resource_prefix='sponsor-showroom-', scroll=True, timeout=20)
    target_id = 'sponsor-showroom-' + str(business_id)
    for _ in range(5):
        target = next((node for node in tree().iter('node')
                       if node.get('resource-id') in (target_id, APP + ':id/' + target_id)
                       and node.get('enabled') == 'true'), None)
        if target is not None:
            x1, y1, x2, y2 = bounds(target)
            assert x2 > x1 and y2 > y1, 'Sponsor card has no touch area'
            adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))
            break
        tap('Next sponsor')
    else:
        raise AssertionError('The admitted showroom is absent from the sponsor pool')
    find(business_name, timeout=60)
    focus = adb('shell', 'dumpsys', 'window', 'displays')
    assert any(APP + '/' in line for line in focus.splitlines()
               if 'mCurrentFocus=' in line), 'Sponsor opened outside the native app'
    find('Search this business', scroll=True)
    capture('01-featured-sponsor-showroom')
    adb('shell', 'input', 'keyevent', '4')
    find('Next sponsor', scroll=True)
    capture('01-featured-sponsor-return')
    tap('Showrooms')
    find('Business locations')


def wait_backend():
    for _ in range(90):
        try:
            url = 'http://127.0.0.1:3000/api/mobile/v1/shops/' + fixture['handle']
            with urllib.request.urlopen(url, timeout=5) as response:
                shop = json.load(response)
            assert shop['id'] == fixture['businessId'] and shop['isDemo']
            assert any(p['id'] == fixture['productId'] and not p['options'] for p in shop['products'])
            return
        except (OSError, ValueError):
            time.sleep(1)
    raise AssertionError('Disposable public API did not become ready')


result = 'failed'
failure = None
try:
    apk = ROOT / 'client.apk'
    tools = sorted((Path(os.environ['ANDROID_HOME']) / 'build-tools').glob('*/aapt'))
    if not tools:
        raise AssertionError('Android aapt is unavailable')
    badging = run([str(tools[-1]), 'dump', 'badging', str(apk)])
    assert "package: name='com.africmade.qa'" in badging and 'application-debuggable' in badging
    native = json.loads((ROOT / 'native-build.json').read_text())
    assert native['key'] == os.environ['NATIVE_QA_CACHE_KEY']
    assert native['sha256'] == hashlib.sha256(apk.read_bytes()).hexdigest()
    (OUT / 'artifact.json').write_text(json.dumps({'javascriptSource': fixture['source'],
        'nativeSource': native['source'], 'nativeInputsKey': native['key'],
        'apkSha256': hashlib.sha256(apk.read_bytes()).hexdigest(), 'package': APP,
        'debuggable': True, 'api': adb('shell', 'getprop', 'ro.build.version.sdk').strip(),
        'abi': adb('shell', 'getprop', 'ro.product.cpu.abi').strip(),
        'dataTarget': 'disposable-local-postgres', 'map': 'synthetic-background'}, indent=2))
    wait_backend()
    adb('install', '-r', str(apk), timeout=90)
    adb('reverse', 'tcp:8081', 'tcp:8081')
    adb('logcat', '-c')
    launch = 'exp+africmade-qa://expo-development-client/?url=' + urllib.parse.quote('http://localhost:8081', safe='')
    launch += '&disableOnboarding=1&disableFab=1&disableAutoLaunch=1'
    adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', shlex.quote(launch), APP)
    find('Business locations', timeout=180)
    capture('01-market-map')
    visit_featured_sponsor(fixture['businessId'], fixture['businessName'])
    tap('Product listings')
    find('Search products')
    capture('02-product-search')
    type_into('Search products', fixture['productName'])
    capture('03-search-keyboard')
    adb('shell', 'input', 'keyevent', '4')
    tap(fixture['productName'], timeout=60, widget='android.widget.Button')
    find(fixture['productName'], timeout=60)
    find(fixture['businessName'], timeout=60)
    find('Ready to ship', timeout=30)
    find('Inquire about this item only', timeout=30)
    capture('04-product')
    tap('View showroom', scroll=True)
    find('Search this business', scroll=True)
    tap('Verification')
    find('Example verification', timeout=45)
    find('Business location', scroll=True)
    find('Business license', scroll=True)
    find('Owner identity', scroll=True)
    capture('04-showroom-verification')
    tap('Story')
    find('About the producer', scroll=True)
    capture('04-showroom-story')
    tap('Products')
    tap('View details: ' + fixture['productName'], scroll=True, timeout=60)
    find('Inquire about this item only', timeout=45)
    capture('04-showroom-explicit-details')
    adb('shell', 'input', 'keyevent', '4')
    tap('Add to inquiry list: ' + fixture['productName'], scroll=True, timeout=60)
    find('View inquiry list (1)', timeout=45)
    capture('04-showroom-quick-inquiry')
    tap('Report business', scroll=True)
    find('Send report')
    capture('04-showroom-guest-report')
    tap('Cancel')
    find('Report business', widget='android.widget.Button')
    tap('Block business', widget='android.widget.Button')
    find('This block applies only on this device.')
    capture('04-showroom-device-block')
    tap('Cancel')
    tap('Block business', widget='android.widget.Button')
    find('This block applies only on this device.')
    tap('Block business', widget='android.widget.Button')
    find('Business blocked.')
    capture('04-showroom-blocked')
    tap('Blocked businesses', widget='android.widget.Button')
    find(fixture['businessName'])
    tap('Unblock business')
    find('No blocked businesses.')
    adb('shell', 'input', 'keyevent', '4')
    find('Search this business')
    find('View inquiry list (1)')
    adb('shell', 'input', 'keyevent', '4')
    find('Inquire about this item only', timeout=45)
    run(['node', '--import', 'tsx', 'scripts/native-qa-demo.ts', '--limited'], timeout=30)
    find('Limited availability', timeout=45)
    capture('04-demo-live-update')
    adb('shell', 'input', 'keyevent', '4')
    find('Search products')
    find(fixture['productName'])
    capture('05-native-back-retains-search')
    tap(fixture['productName'], widget='android.widget.Button')
    tap('Add to inquiry list', scroll=True)
    find('Added to inquiry list')
    capture('06-product-added')
    tap('View inquiry list (1)')
    find(fixture['productName'])
    send_saved_inquiry(fixture['businessName'])
    tap('About')
    find('About AfricMade', timeout=45)
    capture('09-about')
    tap('Login')
    find('Sign in to your showroom')
    find('For producers and business owners managing their digital showroom.')
    find('Buyers can explore showrooms without signing in.')
    capture('10-login-entry')
    result = 'passed'
except Exception as error:
    failure = str(error)[:500]
    try:
        capture('failure')
    except Exception:
        pass
    raise
finally:
    postcheck_failure = None
    try:
        logs = adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'ReactNativeJS:E')
        (ROOT / 'device-errors.log').write_text(logs)
        crash = public_crash_summary(logs)
        (OUT / 'crash-summary.json').write_text(json.dumps(crash, indent=2))
        if crash['fatalException'] and result == 'passed':
            postcheck_failure = 'Android reported a fatal exception; inspect protected local logs'
    except subprocess.SubprocessError:
        (OUT / 'crash-summary.json').write_text(json.dumps({'fatalException': None,
            'diagnosticStatus': 'logcat-unavailable'}))
        if result == 'passed':
            postcheck_failure = 'Android error log was unavailable after the UI smoke'
    if postcheck_failure:
        result = 'failed'
        failure = postcheck_failure
    (OUT / 'ui-report.json').write_text(json.dumps({'source': fixture['source'], 'result': result,
        'failedReason': failure, 'steps': steps, 'authAndPush': 'not exercised'}, indent=2))
    if postcheck_failure:
        raise AssertionError(postcheck_failure)
