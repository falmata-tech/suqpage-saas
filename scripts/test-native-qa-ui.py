"""Exercise actual driver readiness functions with controlled ADB/clock ports."""
import ast
import json
import sys
from pathlib import Path
import re
import subprocess
import tempfile
from types import SimpleNamespace
import xml.etree.ElementTree as ET

source = ast.parse(Path(__file__).with_name('native-qa-ui.py').read_text())
if sys.argv[1:2] == ['--inquiry-steps']:
    # Run the emulator's own journey against recording ports without opening ADB.
    name = 'send_saved_inquiry'
    assert any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == name
               for n in ast.walk(source)), 'The emulator must exercise the shared inbox journey'
    journey = next(n for n in source.body if isinstance(n, ast.FunctionDef) and n.name == name)
    steps = []

    def record(action):
        return lambda *args, **kwargs: steps.append([action, *args])

    ports = {action: record(action) for action in ('tap', 'type_into', 'find')}
    ports.update(capture=lambda name: None, dismiss_keyboard=lambda: None)
    exec(compile(ast.Module(body=[journey], type_ignores=[]), 'android-inquiry', 'exec'), ports)
    ports[name](sys.argv[2])
    print(json.dumps(steps))
    sys.exit(0)

selected = [n for n in source.body if isinstance(n, (ast.FunctionDef, ast.ClassDef))
            and n.name in {'UiHierarchyNotReady', 'tree', 'bounds', 'find', 'dismiss_keyboard',
                           'public_crash_summary', 'covered_by_inquiry_dock'}]
code = compile(ast.Module(body=selected, type_ignores=[]), 'actual-native-driver', 'exec')
xml = '<hierarchy><node text="Business locations" enabled="true" clickable="true" bounds="[0,0][100,40]"/></hierarchy>'


def fixture(root, busy, broken=False):
    state = {'time': 0, 'dumps': 0, 'clears': 0, 'current': None}

    def adb(*args, **kwargs):
        if broken:
            raise ConnectionError('Disconnected fixture device')
        if args[1] == 'rm':
            state['clears'] += 1
            state['current'] = None
        elif args[1] == 'uiautomator':
            state['dumps'] += 1
            if state['dumps'] > busy:
                state['current'] = xml
        elif args[1] == 'cat':
            if state['current'] is None:
                raise subprocess.CalledProcessError(1, ['adb'], stderr='No such file or directory')
            return state['current']
        return ''

    clock = SimpleNamespace(monotonic=lambda: state['time'], sleep=lambda n: state.update(time=state['time'] + n))
    scope = {'ROOT': Path(root), 'adb': adb, 'ET': ET, 're': re, 'time': clock, 'subprocess': subprocess}
    exec(code, scope)
    return state, scope['find']


with tempfile.TemporaryDirectory() as root:
    state, find = fixture(root, busy=1)
    assert find('Business locations', timeout=3).get('text') == 'Business locations'
    assert state['time'] == 1 and state['clears'] == state['dumps'] == 2
    state, find = fixture(root, busy=100)
    try:
        find('Business locations', timeout=3)
        raise AssertionError('Permanent non-readiness was accepted')
    except AssertionError as error:
        assert 'Missing native control' in str(error)
    assert state['time'] == 3 and state['clears'] == 3
    _, find = fixture(root, busy=0, broken=True)
    try:
        find('Business locations', timeout=3)
        raise AssertionError('A disconnection was hidden')
    except ConnectionError:
        pass
print('PASS native driver busy-start retry, fresh hierarchy, finite deadline and device-error propagation.')

# The live keyboard/search screen exposes both an EditText containing the typed
# product name and a product Button with that same accessible label.
with tempfile.TemporaryDirectory() as root:
    xml = '<hierarchy><node text="Product" class="android.widget.EditText" enabled="true" clickable="true" bounds="[0,0][100,40]"/><node content-desc="Product" class="android.widget.Button" enabled="true" clickable="true" bounds="[0,50][100,100]"/></hierarchy>'
    _, find = fixture(root, busy=0)
    assert find('Product', widget='android.widget.Button').get('content-desc') == 'Product'
print('PASS native product action is distinct from identically named search input.')

with tempfile.TemporaryDirectory() as root:
    xml = '<hierarchy><node text="Your name" class="android.widget.TextView" enabled="true" bounds="[0,99][100,100]"/><node content-desc="Your name" class="android.widget.EditText" enabled="true" bounds="[0,50][100,98]"/></hierarchy>'
    _, find = fixture(root, busy=0)
    assert find('Your name', widget='android.widget.EditText').get('class') == 'android.widget.EditText'
for shown in [False, True]:
    calls = []

    def ime_adb(*args):
        calls.append(args)
        return 'mInputShown=' + str(shown).lower()

    scope = {'adb': ime_adb, 're': re}
    exec(code, scope)
    scope['dismiss_keyboard']()
    assert len(calls) == (2 if shown else 1)
print('PASS native inputs exclude clipped labels and hide only an observed keyboard before form scrolling.')

with tempfile.TemporaryDirectory() as root:
    scope = {'APP': 'com.africmade.qa', 're': re}
    exec(code, scope)
    public_crash_summary = scope['public_crash_summary']
    logs = ('11-14 E ReactNativeJS: TypeError: private@example.com ' +
            'https://private.example/secret?token=abc123\n' +
            '11-14 E AndroidRuntime: FATAL EXCEPTION: mqt_js\n' +
            '11-14 E AndroidRuntime: Process: com.africmade.qa, PID: 913\n' +
            '11-14 E AndroidRuntime: java.lang.RuntimeException: api-key=secret123\n' +
            '11-14 E AndroidRuntime:   at com.facebook.react.JSApplication.onError(App.java:52)\n')
    report = public_crash_summary(logs)
    assert report['fatalException'] is True
    assert report['fatalProcesses'] == ['qa-app']
    assert report['exceptionTypes'] == ['TypeError', 'java.lang.RuntimeException']
    assert report['stackMethods'] == ['com.facebook.react.JSApplication.onError']
    assert report['logLinesExamined'] == 5
    serialized = str(report)
    assert all(secret not in serialized for secret in
               ['private@example.com', 'private.example', 'secret123', 'abc123'])
    assert public_crash_summary('11-14 E AndroidRuntime: No exception')['fatalException'] is False
    other = public_crash_summary('11-14 E AndroidRuntime: FATAL EXCEPTION: main\n'
                                 '11-14 E AndroidRuntime: Process: com.unexpected.app, PID: 3')
    assert other['fatalProcesses'] == ['other']
    many = public_crash_summary('\n'.join('11-14 E AndroidRuntime: at com.example.C%d.fail(F.java:1)' % i
                                           for i in range(1000)))
    assert many['logLinesExamined'] == 1000 and len(many['stackMethods']) == 16
print('PASS native crash receipt retains bounded identifiers without raw messages or runtime data.')

# Exercise the actual sponsor/Back journey with recording ports before an emulator
# build. The real Android run still owns OS focus and route/scroll evidence.
sponsor_journey = next(node for node in source.body
                       if isinstance(node, ast.FunctionDef) and node.name == 'visit_featured_sponsor')
assert any(isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
           and node.func.id == 'visit_featured_sponsor' for node in ast.walk(source))
sponsor_events = []
sponsor_state = {'current': 2, 'outside': False}


def sponsor_tree():
    return ET.fromstring('<hierarchy><node text="Pause sponsors"/>'
                         '<node resource-id="sponsor-showroom-' + str(sponsor_state['current'])
                         + '" enabled="true" bounds="[0,0][100,40]"/></hierarchy>')


def sponsor_tap(label, **kwargs):
    sponsor_events.append(['tap', label])
    if label == 'Next sponsor':
        sponsor_state['current'] = 1


def sponsor_adb(*args):
    sponsor_events.append(['adb', *args])
    # Actual API35 diagnostics put focus under displays; the windows
    # subsection lists the app but omits mCurrentFocus entirely.
    if args == ('shell', 'dumpsys', 'window', 'windows'):
        return 'WINDOW MANAGER WINDOWS\nWindow #0 com.africmade.qa/Activity'
    if args == ('shell', 'dumpsys', 'window', 'displays'):
        package = 'com.android.chrome' if sponsor_state['outside'] else 'com.africmade.qa'
        return 'WINDOW MANAGER DISPLAY CONTENTS\nmCurrentFocus=Window{ u0 ' + package + '/Activity}\nWindow #0 com.africmade.qa/Activity'
    return ''


sponsor_ports = {'APP': 'com.africmade.qa', 'tree': sponsor_tree, 'tap': sponsor_tap,
                 'adb': sponsor_adb, 'bounds': lambda node: [0, 0, 100, 40],
                 'find': lambda label, **kwargs: sponsor_events.append(['find', label]),
                 'capture': lambda name: sponsor_events.append(['capture', name])}
exec(compile(ast.Module(body=[sponsor_journey], type_ignores=[]), 'android-sponsor', 'exec'), sponsor_ports)
sponsor_ports['visit_featured_sponsor'](1, 'Fixture producer')
assert sponsor_events == [
    ['tap', 'Featured'], ['find', 'Next sponsor'], ['tap', 'Pause sponsors'],
    ['find', 'Sponsored showroom'], ['tap', 'Next sponsor'], ['adb', 'shell', 'input', 'tap', '50', '20'],
    ['find', 'Fixture producer'], ['adb', 'shell', 'dumpsys', 'window', 'displays'],
    ['find', 'Search this business'], ['capture', '01-featured-sponsor-showroom'],
    ['adb', 'shell', 'input', 'keyevent', '4'], ['find', 'Next sponsor'],
    ['capture', '01-featured-sponsor-return'], ['tap', 'Showrooms'], ['find', 'Business locations']]
sponsor_state.update(current=2, outside=True)
try:
    sponsor_ports['visit_featured_sponsor'](1, 'Fixture producer')
except AssertionError as error:
    assert str(error) == 'Sponsor opened outside the native app'
else:
    raise AssertionError('An external browser handoff passed the native sponsor check')
print('PASS actual sponsor journey checks native app focus, card identity and Back return; browser handoff fails.')

# A native node can be visible/enabled while the fixed inquiry action owns its
# center point. These independently chosen coordinates model the real CI dock
# [524,1542][1049,1668], which intercepted the intended footer tap.
for dock_id in ['public-inquiry-list', 'com.africmade.qa:id/public-inquiry-list']:
    state = {'time': 0, 'swipes': 0}
    def observed_tree():
        y = 1500 if state['swipes'] == 0 else 1100
        return ET.fromstring('<hierarchy><node content-desc="Report business" class="android.widget.Button" '
            'enabled="true" clickable="true" bounds="[400,%d][800,%d]"/>' % (y, y + 126)
            + '<node resource-id="' + dock_id + '" content-desc="View inquiry list (1)" '
            'class="android.widget.Button" enabled="true" clickable="true" bounds="[524,1542][1049,1668]"/></hierarchy>')
    def observed_adb(*args, **kwargs):
        if args == ('shell', 'wm', 'size'):
            return 'Physical size: 1080x1920'
        if args[:3] == ('shell', 'input', 'swipe'):
            state['swipes'] += 1
        return ''
    scope = {'tree': observed_tree, 'adb': observed_adb, 'ET': ET, 're': re,
             'time': SimpleNamespace(monotonic=lambda: state['time'],
                 sleep=lambda n: state.update(time=state['time'] + n))}
    exec(code, scope)
    scope['tree'] = observed_tree
    assert scope['find']('Report business').get('bounds') == '[400,1500][800,1626]'
    assert state['swipes'] == 0, 'Reading a label must not scroll or dismiss anything'
    target = scope['find']('Report business', scroll=True, for_tap=True)
    assert state['swipes'] == 1 and target.get('bounds') == '[400,1100][800,1226]'
    assert scope['find']('View inquiry list (1)', for_tap=True).get('resource-id') == dock_id
    assert state['swipes'] == 1, 'Explicit dock navigation stays directly tappable'

# Permanent coverage is a real failure: no forced click, hidden success or
# unbounded gesture loop is allowed. Disabled but visible docks must not be assumed to allow taps through them.
state = {'time': 0, 'swipes': 0}
fixed_tree = ET.fromstring('<hierarchy><node content-desc="Report business" enabled="true" '
    'clickable="true" bounds="[400,1500][800,1626]"/><node resource-id="public-inquiry-list" '
    'enabled="true" clickable="true" bounds="[524,1542][1049,1668]"/></hierarchy>')
scope = {'tree': lambda: fixed_tree, 'adb': observed_adb, 'ET': ET, 're': re,
         'time': SimpleNamespace(monotonic=lambda: state['time'],
             sleep=lambda n: state.update(time=state['time'] + n))}
exec(code, scope)
scope['tree'] = lambda: fixed_tree
try:
    scope['find']('Report business', timeout=12, scroll=True, for_tap=True)
except AssertionError as error:
    assert str(error) == 'Missing native control: Report business'
else:
    raise AssertionError('Permanently covered target was accepted')
assert state['time'] == 12 and state['swipes'] == 8
fixed_tree[1].set('enabled', 'false')
try:
    scope['find']('Report business', timeout=2, for_tap=True)
except AssertionError:
    pass
else:
    raise AssertionError('A disabled but still visible dock was treated as transparent')
fixed_tree[1].set('bounds', '[0,0][0,0]')
assert scope['find']('Report business', for_tap=True) is fixed_tree[0]

# Exercise the actual action entry point so a later tap implementation cannot
# silently stop requesting the coverage check while these geometry tests pass.
tap_definition = next(node for node in source.body if isinstance(node, ast.FunctionDef) and node.name == 'tap')
actions = []
def guarded_find(label, **kwargs):
    assert label == 'Report business' and kwargs == {'for_tap': True, 'scroll': True}
    return ET.fromstring('<node bounds="[400,1100][800,1226]"/>')
tap_scope = {'find': guarded_find, 'bounds': scope['bounds'],
             'adb': lambda *args: actions.append(args)}
exec(compile(ast.Module(body=[tap_definition], type_ignores=[]), 'actual-guarded-tap', 'exec'), tap_scope)
tap_scope['tap']('Report business', scroll=True)
assert actions == [('shell', 'input', 'tap', '600', '1163')]
print('PASS native taps scroll covered footer targets clear of the inquiry dock; explicit dock taps and bounded failure remain enforced.')

# Independent observed failure: controls are visible at the bottom of the
# viewport, while UIAutomator omits the sponsor card entirely until one more
# scroll. Exercise the actual complete sponsor journey and actual find logic.
for prefix in ['', 'com.africmade.qa:id/']:
    state = {'time': 0, 'swipes': 0, 'current': 2, 'opened': None, 'captures': []}
    def viewport_tree():
        card = ('<node resource-id="' + prefix + 'sponsor-showroom-' + str(state['current'])
                + '" enabled="true" bounds="[50,900][1030,1450]"/>') if state['swipes'] else ''
        return ET.fromstring('<hierarchy><node content-desc="Next sponsor" enabled="true" '
            'bounds="[900,1550][1000,1650]"/><node content-desc="Pause sponsors"/>' + card + '</hierarchy>')
    def viewport_adb(*args, **kwargs):
        if args == ('shell', 'wm', 'size'):
            return 'Physical size: 1080x1920'
        if args[:3] == ('shell', 'input', 'swipe'):
            state['swipes'] += 1
        if args[:3] == ('shell', 'input', 'tap'):
            assert state['swipes'] == 1 and state['current'] == 1
            state['opened'] = 1
        if args == ('shell', 'dumpsys', 'window', 'displays'):
            return 'mCurrentFocus=Window{ u0 com.africmade.qa/Activity}'
        return ''
    scope = {'APP':'com.africmade.qa','adb':viewport_adb,'ET':ET,'re':re,
             'time':SimpleNamespace(monotonic=lambda:state['time'],
                 sleep=lambda n:state.update(time=state['time']+n))}
    exec(code, scope)
    scope['tree'] = viewport_tree
    actual_find = scope['find']
    def journey_find(label, **kwargs):
        if label in ['Next sponsor', 'Sponsored showroom']:
            return actual_find(label, **kwargs)
        if label in ['Fixture producer', 'Search this business']:
            assert state['opened'] == 1
    def journey_tap(label, **kwargs):
        if label == 'Next sponsor':
            state['current'] = state['current'] % 5 + 1
    scope.update(find=journey_find, tap=journey_tap,
                 capture=lambda name:state['captures'].append(name))
    exec(compile(ast.Module(body=[sponsor_journey], type_ignores=[]), 'observed-sponsor-viewport', 'exec'), scope)
    assert actual_find('Next sponsor', scroll=True) is not None
    assert state['swipes'] == 0, 'A visible carousel control does not prove its card is visible'
    scope['visit_featured_sponsor'](1, 'Fixture producer')
    assert state['opened'] == 1 and state['swipes'] == 1
    assert state['captures'] == ['01-featured-sponsor-showroom','01-featured-sponsor-return']
    state.update(time=0,swipes=0)
    scope['tree'] = lambda:ET.fromstring('<hierarchy><node resource-id="unrelated-showroom-1" enabled="true" bounds="[50,900][1030,1450]"/></hierarchy>')
    try:
        actual_find('Sponsored showroom', resource_prefix='sponsor-showroom-', scroll=True, timeout=12)
        raise AssertionError('An absent sponsor card was accepted')
    except AssertionError as error:
        assert str(error) == 'Missing native control: Sponsored showroom'
    assert state['swipes'] == 8 and state['time'] == 12
print('PASS observed sponsor controls/card viewport gap, bare/qualified IDs, exact showroom/Back and finite absent-card failure.')
