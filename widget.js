/* WorldWeatherWeb climate widget — embeddable month-by-month climate card.
   Usage:
     <div class="worldweatherweb-widget" data-destination="bali" data-size="article">
       <a href="https://worldweatherweb.com/weather/bali/august/">Bali climate by month — data by WorldWeatherWeb</a>
     </div>
     <script async src="https://worldweatherweb.com/widget.js"></script>
   No cookies, no tracking, no fingerprinting. Data: /widget-data/<slug>.json
   (30-year climate averages, same figures as worldweatherweb.com guides). */
(function () {
  "use strict";
  var script = document.currentScript;
  var BASE = "https://worldweatherweb.com";
  if (script && script.src) {
    try { BASE = new URL(script.src).origin; } catch (e) { /* keep default */ }
  }

  var CSS = [
    ".www-w{box-sizing:border-box;background:linear-gradient(160deg,#12263a 0%,#16324e 70%,#1b4066 100%);color:#fff;border-radius:16px;padding:20px 20px 14px;box-shadow:0 10px 30px rgba(18,38,58,.25);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;line-height:1.45;text-align:left}",
    ".www-w *{box-sizing:border-box;margin:0;padding:0}",
    ".www-w .www-eyebrow{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#38bdf8}",
    ".www-w .www-place{font-size:26px;font-weight:800;line-height:1.15;margin:2px 0}",
    ".www-w .www-place span{color:#fbbf24}",
    ".www-w .www-verdict{font-size:13.5px;color:#cfe3f5;margin-bottom:14px}",
    ".www-w .www-months{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin-bottom:14px}",
    ".www-w .www-months button{appearance:none;border:0;cursor:pointer;background:rgba(255,255,255,.10);color:#cfe3f5;border-radius:6px;padding:5px 0 4px;font-size:10.5px;font-weight:700;font-family:inherit}",
    ".www-w .www-months button:hover{background:rgba(56,189,248,.35);color:#fff}",
    ".www-w .www-months button.www-active{background:#f59e0b;color:#12263a}",
    ".www-w .www-months button.www-best{box-shadow:inset 0 0 0 1.5px #fbbf24}",
    ".www-w .www-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}",
    ".www-w .www-stat{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.10);border-radius:10px;padding:10px 6px;text-align:center}",
    ".www-w .www-stat .www-v{font-size:20px;font-weight:800;line-height:1.1}",
    ".www-w .www-stat .www-v small{font-size:12px;font-weight:700;color:#9fc6e8}",
    ".www-w .www-stat .www-k{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9fc6e8;margin-top:3px}",
    ".www-w .www-scorebar{height:6px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:12px;overflow:hidden}",
    ".www-w .www-scorebar i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#f59e0b);border-radius:3px;transition:width .35s ease}",
    ".www-w .www-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.14);font-size:12px;color:#9fc6e8}",
    ".www-w .www-foot a{color:#fbbf24;font-weight:700;text-decoration:none}",
    ".www-w .www-foot a:hover{text-decoration:underline}",
    ".www-w.www-sidebar{max-width:300px}",
    ".www-w.www-sidebar .www-place{font-size:22px}",
    ".www-w.www-sidebar .www-stats{grid-template-columns:repeat(2,1fr)}",
    ".www-w.www-sidebar .www-months{grid-template-columns:repeat(6,1fr)}",
    ".www-w.www-sidebar .www-foot{flex-direction:column;align-items:flex-start;gap:2px}",
    ".www-w.www-article{max-width:600px}",
    ".www-w.www-strip{display:flex;align-items:center;gap:16px;padding:14px 18px;flex-wrap:wrap}",
    ".www-w.www-strip .www-place{font-size:19px;white-space:nowrap}",
    ".www-w.www-strip .www-eyebrow{font-size:10px}",
    ".www-w .www-strip-stats{display:flex;gap:18px;flex:1;justify-content:center;text-align:center}",
    ".www-w .www-strip-stats .www-v{font-size:17px;font-weight:800}",
    ".www-w .www-strip-stats .www-k{font-size:9.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9fc6e8}",
    ".www-w .www-strip-link{font-size:12px;color:#9fc6e8;white-space:nowrap}",
    ".www-w .www-strip-link a{color:#fbbf24;font-weight:700;text-decoration:none}"
  ].join("\n");

  function injectCSS() {
    if (document.getElementById("www-widget-css")) return;
    var style = document.createElement("style");
    style.id = "www-widget-css";
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function stat(valueHTML, label) {
    var d = el("div", "www-stat");
    var v = el("div", "www-v");
    v.innerHTML = valueHTML;
    d.appendChild(v);
    d.appendChild(el("div", "www-k", label));
    return d;
  }

  function round(v) { return v == null ? "—" : String(Math.round(v)); }

  function render(host, data, size) {
    var months = data.months;
    var best = data.best_month - 1;
    var current = best;
    var showCredit = host.getAttribute("data-credit") !== "no";

    host.innerHTML = "";
    var card = el("div", "www-w www-" + size);
    host.appendChild(card);

    function monthUrl(m) {
      return BASE + "/weather/" + data.slug + "/" + months[m].name.toLowerCase() + "/";
    }
    function creditLink(m) {
      var a = el("a", null, "WorldWeatherWeb — " + data.name + " in " + months[m].name);
      a.href = monthUrl(m);
      return a;
    }

    if (size === "strip") {
      var m = months[best];
      var left = el("div");
      left.appendChild(el("div", "www-eyebrow", "Best time to visit"));
      var place = el("div", "www-place");
      place.appendChild(document.createTextNode(data.name + " · "));
      place.appendChild(el("span", null, m.name));
      left.appendChild(place);
      card.appendChild(left);
      var stats = el("div", "www-strip-stats");
      [[round(m.high) + "°C", "Day"], [round(m.low) + "°C", "Night"],
       [round(m.rain_days), "Rain days"], [(m.score == null ? "—" : m.score + "/10"), "Score"]]
        .forEach(function (pair) {
          var s = el("div");
          s.appendChild(el("div", "www-v", pair[0]));
          s.appendChild(el("div", "www-k", pair[1]));
          stats.appendChild(s);
        });
      card.appendChild(stats);
      if (showCredit) {
        var link = el("div", "www-strip-link");
        link.appendChild(document.createTextNode("Data: "));
        link.appendChild(creditLink(best));
        card.appendChild(link);
      }
      return;
    }

    card.appendChild(el("div", "www-eyebrow", "Climate by month"));
    var title = el("div", "www-place");
    var titlePlace = document.createTextNode(
      data.name + (data.country && data.country !== data.name ? ", " + data.country : "") + " — ");
    var titleMonth = el("span", null, months[current].name);
    title.appendChild(titlePlace);
    title.appendChild(titleMonth);
    card.appendChild(title);
    var verdict = el("div", "www-verdict", months[current].verdict);
    card.appendChild(verdict);

    var monthBar = el("div", "www-months");
    var buttons = months.map(function (mo, i) {
      var b = el("button", null, mo.name.slice(0, 3));
      b.type = "button";
      b.title = mo.name + (mo.score == null ? "" : " — score " + mo.score + "/10");
      if (i === best) b.classList.add("www-best");
      b.addEventListener("click", function () { pick(i); });
      monthBar.appendChild(b);
      return b;
    });
    card.appendChild(monthBar);

    var statsBox = el("div", "www-stats");
    card.appendChild(statsBox);
    var barWrap = el("div", "www-scorebar");
    var bar = el("i");
    barWrap.appendChild(bar);
    card.appendChild(barWrap);

    var foot = el("div", "www-foot");
    foot.appendChild(el("span", null, "30-year climate averages"));
    var creditSpan = el("span");
    foot.appendChild(creditSpan);
    card.appendChild(foot);

    function pick(i) {
      current = i;
      var mo = months[i];
      titleMonth.textContent = mo.name;
      verdict.textContent = mo.verdict;
      statsBox.innerHTML = "";
      statsBox.appendChild(stat(round(mo.high) + "<small>°C</small>", "Day high"));
      statsBox.appendChild(stat(round(mo.low) + "<small>°C</small>", "Night low"));
      statsBox.appendChild(stat(round(mo.rain_days), "Rain days"));
      statsBox.appendChild(stat((mo.score == null ? "—" : mo.score + "<small>/10</small>"), "Visit score"));
      bar.style.width = (mo.score == null ? 0 : mo.score * 10) + "%";
      buttons.forEach(function (b, j) { b.classList.toggle("www-active", j === i); });
      creditSpan.innerHTML = "";
      if (showCredit) {
        creditSpan.appendChild(document.createTextNode("Data: "));
        creditSpan.appendChild(creditLink(i));
      }
    }
    pick(best);
  }

  function initOne(host) {
    if (host.getAttribute("data-www-init")) return;
    host.setAttribute("data-www-init", "1");
    var slug = (host.getAttribute("data-destination") || "").trim().toLowerCase();
    var size = (host.getAttribute("data-size") || "article").trim().toLowerCase();
    if (["article", "sidebar", "strip"].indexOf(size) === -1) size = "article";
    if (!/^[a-z0-9-]+$/.test(slug)) return; // leave placeholder link as-is
    fetch(BASE + "/widget-data/" + slug + ".json", { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { injectCSS(); render(host, data, size); })
      .catch(function () { /* keep the placeholder attribution link */ });
  }

  function initAll() {
    var hosts = document.querySelectorAll(".worldweatherweb-widget");
    for (var i = 0; i < hosts.length; i++) initOne(hosts[i]);
  }

  // Exposed for the WordPress plugin / dynamic pages that add widgets later.
  window.WorldWeatherWebWidget = { init: initAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
