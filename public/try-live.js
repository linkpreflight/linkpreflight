(function () {
  var form = document.getElementById("try-form");
  var input = document.getElementById("try-url");
  var pick = document.getElementById("try-pick");
  var btn = document.getElementById("try-submit");
  var statusEl = document.getElementById("try-status");
  var verdictEl = document.getElementById("try-verdict");
  var jsonEl = document.getElementById("try-json");
  if (!form || !input || !pick || !btn || !statusEl || !verdictEl || !jsonEl) return;

  function show(el, text) {
    el.hidden = false;
    el.textContent = text;
  }
  function hide(el) {
    el.hidden = true;
    el.textContent = "";
  }
  function setBusy(busy) {
    btn.disabled = busy;
    input.disabled = busy;
    pick.disabled = busy;
    btn.textContent = busy ? "Checking…" : "Check URL";
  }

  pick.addEventListener("change", function () {
    if (pick.value) input.value = pick.value;
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var url = String(input.value || "").trim();
    hide(verdictEl);
    hide(jsonEl);
    if (!url) {
      show(statusEl, "Enter a URL or pick a sample, then check.");
      return;
    }
    setBusy(true);
    show(statusEl, "Checking…");
    try {
      var res = await fetch("/v1/preflight?url=" + encodeURIComponent(url), { headers: { accept: "application/json" } });
      var text = await res.text();
      var data = null;
      try { data = JSON.parse(text); } catch (err) { data = null; }
      if (data) show(jsonEl, JSON.stringify(data, null, 2));
      else show(jsonEl, text || "(empty response)");

      if (res.status === 429) {
        var msg = (data && data.message) ? data.message : "Free daily limit reached. Try again after 00:00 UTC, or buy a pack.";
        if (data && data.payment_link) msg += " " + data.payment_link;
        show(statusEl, "Rate limited (HTTP 429). " + msg);
        return;
      }
      if (!res.ok) {
        var errMsg = (data && (data.message || data.error)) ? (data.message || data.error) : ("Request failed with HTTP " + res.status + ".");
        show(statusEl, errMsg);
        return;
      }
      var verdict = data && data.verdict ? String(data.verdict) : "unknown";
      show(verdictEl, "Verdict: " + verdict);
      show(statusEl, "HTTP " + res.status + (data && data.final_url ? " · " + data.final_url : ""));
    } catch (err) {
      hide(jsonEl);
      show(statusEl, "Could not reach the API. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  });
})();
