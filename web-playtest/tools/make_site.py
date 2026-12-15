#!/usr/bin/env python3
"""Build the hosted browser site folder from web-playtest/.

usage: make_site.py OUT_DIR

Copies the runtime files only (index.html, top-level *.js, assets/, .nojekyll). It leaves out
tests/, tools/ and SPEC.md. It then adds a small build badge: build id, time and a "What's new" list
taken from the latest git commits. The badge is a hosted-build extra written into OUT_DIR only.
The source index.html is not changed, so local runs and the acceptance tests never see it.
Used by .github/workflows/pages.yml and by hand when deploying to gh-pages.
"""
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)            # web-playtest/
REPO = os.path.dirname(SRC)


def git(*args):
    try:
        return subprocess.check_output(['git', '-C', REPO] + list(args), text=True).strip()
    except Exception:
        return ''


BADGE = r"""(function () {
  var B = window.BB_BUILD;
  if (!B) return;
  var box = document.createElement('div');
  box.id = 'bb-build-badge';
  box.setAttribute('data-testid', 'build-badge');
  box.style.cssText = 'position:fixed;left:50%;bottom:2px;transform:translateX(-50%);z-index:99999;' +
    'font:10px/1.2 system-ui,sans-serif;color:#1c1a2b;background:rgba(255,248,225,.82);' +
    'border:1px solid #1c1a2b;border-radius:8px;padding:2px 8px;opacity:.75;cursor:pointer;' +
    'max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  box.textContent = 'build ' + B.sha + ' · ' + B.when + ' · what’s new';
  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99999;' +
    'font:12px/1.35 system-ui,sans-serif;color:#1c1a2b;background:#fff8e1;border:2px solid #1c1a2b;' +
    'border-radius:10px;padding:8px 10px;width:min(560px,94vw);max-height:60vh;overflow:auto;display:none;';
  var h = document.createElement('div');
  h.style.cssText = 'font-weight:700;margin-bottom:4px;';
  h.textContent = 'Latest changes (newest first)';
  panel.appendChild(h);
  B.changes.forEach(function (c) {
    var r = document.createElement('div');
    r.style.cssText = 'padding:2px 0;border-top:1px solid rgba(28,26,43,.2);';
    r.textContent = c.when + '  ' + c.sha + '  ' + c.subject;
    panel.appendChild(r);
  });
  box.addEventListener('click', function (e) {
    e.stopPropagation();
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });
  ['touchstart', 'pointerdown', 'mousedown'].forEach(function (t) {
    box.addEventListener(t, function (e) { e.stopPropagation(); });
    panel.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  document.body.appendChild(box);
  document.body.appendChild(panel);
})();
"""


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    out = os.path.abspath(sys.argv[1])
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)

    for name in sorted(os.listdir(SRC)):
        p = os.path.join(SRC, name)
        if os.path.isfile(p) and (name == 'index.html' or name.endswith('.js')):
            shutil.copy2(p, os.path.join(out, name))
    shutil.copytree(os.path.join(SRC, 'assets'), os.path.join(out, 'assets'))
    open(os.path.join(out, '.nojekyll'), 'w').close()

    sha = git('rev-parse', '--short', 'HEAD') or 'local'
    now = datetime.now(timezone.utc).strftime('%b %d %H:%M UTC')
    log = git('log', '-n', '25', '--date=format:%b %d %H:%M', '--pretty=format:%h|%ad|%s', '--',
              'web-playtest', 'tuning', 'localization')
    changes = []
    for line in log.splitlines():
        parts = line.split('|', 2)
        if len(parts) == 3:
            changes.append({'sha': parts[0], 'when': parts[1], 'subject': parts[2]})
    build = {'sha': sha, 'when': now, 'changes': changes}
    with open(os.path.join(out, 'whatsnew.js'), 'w', encoding='utf-8') as f:
        f.write('window.BB_BUILD = ' + json.dumps(build, ensure_ascii=False) + ';\n' + BADGE)

    idx = os.path.join(out, 'index.html')
    html = open(idx, encoding='utf-8').read()
    tag = '<script src="whatsnew.js"></script>\n'
    if 'whatsnew.js' not in html:
        html = html.replace('</body>', tag + '</body>', 1)
    open(idx, 'w', encoding='utf-8').write(html)
    print('site built in', out, 'build', sha, 'files', sum(len(fs) for _, _, fs in os.walk(out)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
