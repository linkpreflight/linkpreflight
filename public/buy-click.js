(function () {
  function trackBuy(el) {
    try {
      if (typeof window.va !== "function") return;
      window.va("event", {
        name: "buy_click",
        data: {
          page: el.getAttribute("data-page") || location.pathname,
          location: el.getAttribute("data-location") || "unknown",
        },
      });
    } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href*='buy.stripe.com']") : null;
    if (!a) return;
    trackBuy(a);
  }, true);
})();
