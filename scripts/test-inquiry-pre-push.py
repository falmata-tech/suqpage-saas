"""Check the push gate using two disposable local Git repositories."""
import os
from pathlib import Path
import subprocess
import tempfile

hook = Path('.githooks').resolve()
with tempfile.TemporaryDirectory(prefix='africmade-push-test-') as temporary:
    root = Path(temporary)
    source = root / 'source'
    source.mkdir()
    binaries = root / 'bin'
    binaries.mkdir()
    log = root / 'commands'
    npm = binaries / 'npm'
    npm.write_text('#!/bin/sh\necho "$*" >> "$CALL_LOG"\nexit "$CHECK_STATUS"\n')
    npm.chmod(0o755)
    env = dict(os.environ, PATH=str(binaries) + os.pathsep + os.environ['PATH'],
               CALL_LOG=str(log), CHECK_STATUS='1', GIT_CONFIG_NOSYSTEM='1',
               GIT_CONFIG_GLOBAL=os.devnull)
    # Git exports variables to hooks. Nested test repos must retain their own index and worktree.
    for key in ('GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX', 'GIT_COMMON_DIR',
                'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES'):
        env.pop(key, None)

    def git(*args, check=True):
        return subprocess.run(['git', *args], cwd=source, env=env, capture_output=True,
                              text=True, timeout=15, check=check)

    def commit(path, content):
        file = source / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(content)
        git('add', '--', path)
        git('-c', 'user.name=QA', '-c', 'user.email=qa@example.test', 'commit', '-m', 'fixture')

    git('init', '-b', 'main')
    git('init', '--bare', str(root / 'remote.git'))
    git('remote', 'add', 'origin', str(root / 'remote.git'))
    git('config', 'core.hooksPath', str(hook))
    commit('README.md', 'baseline')
    git('push', 'origin', 'main')
    assert not log.exists()
    baseline = git('rev-parse', 'HEAD').stdout.strip()
    git('switch', '-c', 'buyer')
    commit('apps/mobile/app/inquiry.tsx', 'updated route')
    assert git('push', 'origin', 'buyer', check=False).returncode != 0
    assert git('ls-remote', 'origin', 'refs/heads/buyer').stdout == ''
    env['CHECK_STATUS'] = '0'
    git('push', 'origin', 'buyer')
    commit('README.md', 'documentation update')
    git('push', 'origin', 'buyer')
    assert git('ls-remote', 'origin', 'refs/heads/main').stdout.split()[0] == baseline
    assert log.read_text().splitlines() == ['run check:inquiry-ui', 'run check:inquiry-ui']
print('PASS a failing inquiry gate blocks a local Git push, a passing gate allows it, and docs skip it.')
