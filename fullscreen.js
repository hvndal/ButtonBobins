/* Button & Bobbin browser playtest: full screen button and zoom lock (hosted-build convenience, not gameplay).
 * - A small button, top right, toggles full screen where the browser allows it (Chrome, Edge, Firefox,
 *   Android, iPad). It has no text, only an icon, so no player-facing string is hard-coded.
 * - Press F to toggle it from the keyboard.
 * - It stops the page from zooming while playing: pinch, double-tap and Safari gesture zoom.
 *   (Desktop browser zoom with Ctrl and plus cannot be blocked; use Ctrl+0 to reset it, or full screen.)
 * - iPhone Safari has no page full screen: use Share, Add to Home Screen, then open it from the icon.
 */
(function () {
  'use strict';
  var de = document.documentElement;
  var reqFs = de.requestFullscreen || de.webkitRequestFullscreen || de.msRequestFullscreen;
  var exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

  function toggle() {
    if (!reqFs) return;
    if (isFs()) {
      if (exitFs) exitFs.call(document);
      return;
    }
    var p = reqFs.call(de, { navigationUI: 'hide' });
    var lock = function () {
      try {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
      } catch (e) { /* not supported */ }
    };
    if (p && p.then) p.then(lock, function () {}); else lock();
  }

  // Zoom lock.
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no,viewport-fit=cover');
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  var lastTouchEnd = 0;
  document.addEventListener('touchend', function (e) {
    var now = e.timeStamp;
    if (now - lastTouchEnd < 350 && e.cancelable) e.preventDefault();   // cancelable only: a touchend that ends a scroll or drag is not
    lastTouchEnd = now;
  }, { passive: false });
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey) e.preventDefault();
  }, { passive: false });

  // Button.
  if (!reqFs) return;
  var btn = document.createElement('button');
  btn.id = 'btn-fullscreen';
  btn.setAttribute('data-testid', 'btn-fullscreen');
  btn.setAttribute('aria-label', 'Full screen');
  btn.title = 'Full screen (F)';
  var ICON_IN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231c1a2b' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'/></svg>\")";
  var ICON_OUT = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231c1a2b' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'/></svg>\")";
  btn.style.cssText = 'position:fixed;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));' +
    'width:40px;height:40px;z-index:99998;padding:0;border:2px solid #1c1a2b;border-radius:10px;' +
    'background-color:rgba(255,248,225,.85);background-repeat:no-repeat;background-position:center;' +
    'background-size:24px 24px;opacity:.8;cursor:pointer;touch-action:manipulation;';
  function paint() { btn.style.backgroundImage = isFs() ? ICON_OUT : ICON_IN; }
  paint();
  btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
  ['touchstart', 'pointerdown', 'mousedown'].forEach(function (t) {
    btn.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  document.addEventListener('fullscreenchange', paint);
  document.addEventListener('webkitfullscreenchange', paint);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) toggle();
  });
  document.body.appendChild(btn);
})();
