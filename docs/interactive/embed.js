// ---------------------------------------------------------------------------
// Shared helper for the pages in interactive/.
//
// Every <iframe class="viewer-frame"> on the page gets:
//   * its height fitted to the viewer's content (no inner scrollbar), kept in
//     step as the viewer grows or shrinks;
//   * the site's light/dark choice passed down as data-theme on the viewer's
//     <html>, so a viewer that styles :root[data-theme="dark"] follows the
//     site toggle.
// Viewers are standalone HTML files served from the same origin, so the
// parent can read their document directly.
// ---------------------------------------------------------------------------
(function () {
  "use strict";

  function siteTheme() {
    return document.body.classList.contains("quarto-dark") ? "dark" : "light";
  }

  function contentHeight(doc) {
    var b = doc.body;
    if (!b) return 0;
    var cs = doc.defaultView.getComputedStyle(b);
    return Math.ceil(
      b.getBoundingClientRect().height +
        (parseFloat(cs.marginTop) || 0) +
        (parseFloat(cs.marginBottom) || 0)
    );
  }

  function wire(frame) {
    var min = parseInt(frame.dataset.minHeight || "600", 10);

    function fit() {
      try {
        var h = contentHeight(frame.contentDocument);
        if (h > 0) frame.style.height = Math.max(min, h) + "px";
      } catch (e) {
        /* cross-origin viewer: keep the CSS height */
      }
    }

    function theme() {
      try {
        frame.contentDocument.documentElement.setAttribute("data-theme", siteTheme());
      } catch (e) {}
    }

    function onLoad() {
      theme();
      fit();
      try {
        var doc = frame.contentDocument;
        if (window.ResizeObserver) new ResizeObserver(fit).observe(doc.body);
        // fonts and canvases settle after load
        if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit);
      } catch (e) {}
      setTimeout(fit, 300);
    }

    frame.addEventListener("load", onLoad);
    if (frame.contentDocument && frame.contentDocument.readyState === "complete") onLoad();

    new MutationObserver(theme).observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  function init() {
    document.querySelectorAll("iframe.viewer-frame").forEach(wire);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
