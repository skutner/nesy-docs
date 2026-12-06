(function () {
  var root = document.documentElement;
  var saved = localStorage.getItem("nesy-docs-theme");
  if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  var tBtn = document.getElementById("theme-btn");
  function syncLabel() {
    var cur = root.dataset.theme;
    var isDark = cur === "dark" || (!cur && matchMedia("(prefers-color-scheme: dark)").matches);
    if (tBtn) tBtn.textContent = isDark ? "Light" : "Dark";
  }
  syncLabel();
  if (tBtn) {
    tBtn.addEventListener("click", function () {
      var cur = root.dataset.theme;
      var isDark = cur === "dark" || (!cur && matchMedia("(prefers-color-scheme: dark)").matches);
      root.dataset.theme = isDark ? "light" : "dark";
      localStorage.setItem("nesy-docs-theme", root.dataset.theme);
      syncLabel();
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); } finally { document.body.removeChild(ta); }
    });
  }
  document.querySelectorAll(".code-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pre = btn.closest(".code-block").querySelector("pre");
      copyText(pre.textContent.replace(/\n$/, "")).then(function () {
        btn.textContent = "Copied"; btn.classList.add("done");
      }, function () { btn.textContent = "Press Ctrl+C"; }).then(function () {
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1600);
      });
    });
  });
  var lb = null;
  document.querySelectorAll('.content img[src$=".svg"]').forEach(function (img) {
    img.title = "Click to enlarge";
    img.addEventListener("click", function () {
      if (!lb) {
        lb = document.createElement("div");
        lb.className = "lightbox";
        lb.setAttribute("role", "dialog");
        lb.setAttribute("aria-label", "Enlarged diagram");
        lb.addEventListener("click", function () { lb.classList.remove("open"); });
        document.addEventListener("keydown", function (ev) {
          if (ev.key === "Escape" && lb) lb.classList.remove("open");
        });
        document.body.appendChild(lb);
      }
      while (lb.firstChild) lb.removeChild(lb.firstChild);
      var big = document.createElement("img");
      big.src = img.src; big.alt = img.alt;
      lb.appendChild(big);
      lb.classList.add("open");
    });
  });
  var mBtn = document.getElementById("menu-btn");
  var side = document.getElementById("sidebar");
  if (mBtn && side) {
    mBtn.addEventListener("click", function () { side.classList.toggle("open"); });
  }
  var input = document.getElementById("search-input");
  var box = document.getElementById("search-results");
  var indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch("search-index.json").then(function (r) { return r.json(); });
    }
    return indexPromise;
  }
  function renderMatches(items) {
    while (box.firstChild) box.removeChild(box.firstChild);
    if (!items.length) {
      var empty = document.createElement("div");
      empty.className = "search-item";
      empty.textContent = "No matching pages or headings.";
      box.appendChild(empty);
    } else {
      items.slice(0, 10).forEach(function (it) {
        var a = document.createElement("a");
        a.className = "search-item";
        a.href = it.href;
        var st = document.createElement("strong");
        st.textContent = it.title;
        var sp = document.createElement("span");
        sp.textContent = it.page;
        a.appendChild(st);
        a.appendChild(sp);
        box.appendChild(a);
      });
    }
    box.classList.add("open");
  }
  if (input && box) {
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { box.classList.remove("open"); return; }
      loadIndex().then(function (idx) {
        var hits = idx.filter(function (e) {
          return e.title.toLowerCase().indexOf(q) !== -1 ||
                 e.page.toLowerCase().indexOf(q) !== -1 ||
                 e.text.toLowerCase().indexOf(q) !== -1;
        });
        renderMatches(hits);
      }).catch(function () { box.classList.remove("open"); });
    });
    document.addEventListener("click", function (ev) {
      if (!box.contains(ev.target) && ev.target !== input) box.classList.remove("open");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "/" && document.activeElement !== input) {
        ev.preventDefault(); input.focus();
      } else if (ev.key === "Escape") {
        box.classList.remove("open");
      }
    });
  }
})();
