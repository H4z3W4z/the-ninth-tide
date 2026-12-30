// Page fixes for tablets and phones, injected into the web export by tools/web/deploy.sh.
//  - iOS Safari ignores user-scalable=no: block pinch and double-tap zoom ourselves.
//  - A back swipe (or the browser's Back) would leave the game: keep a history entry.
//  - Keep the screen awake while the game is open (Screen Wake Lock; needs https).
(function () {
  "use strict";

  // Zoom. gesture* are Safari's pinch events; dblclick covers double-tap zoom elsewhere.
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("touchmove", function (e) {
    if (e.touches.length > 1) e.preventDefault();   // two-finger pinch
  }, { passive: false });
  var style = document.createElement("style");
  style.textContent = "html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;" +
    "-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}" +
    "#nt-name{-webkit-user-select:text;user-select:text}";   // the lobby's name box stays editable
  document.head.appendChild(style);

  // Back swipe: one extra history entry; going back lands on it and we put it back.
  try {
    history.pushState({ nt: 1 }, "");
    window.addEventListener("popstate", function () { history.pushState({ nt: 1 }, ""); });
  } catch (e) { /* history unavailable: nothing to guard */ }

  // Keep awake. The lock needs a user gesture on some browsers and drops whenever the
  // page is hidden, so it is asked for on the first tap and again on every return.
  var lock = null;
  function wake() {
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible" || lock) return;
    navigator.wakeLock.request("screen").then(function (l) {
      lock = l;
      l.addEventListener("release", function () { lock = null; });
    }).catch(function () { /* refused (battery saver, no gesture yet): try again later */ });
  }
  document.addEventListener("pointerdown", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
})();
