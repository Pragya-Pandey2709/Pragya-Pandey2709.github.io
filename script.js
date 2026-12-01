(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme toggle: explicit choice wins over the OS preference and is remembered.
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Top bar hairline, reading progress, and the nav link for the section in view.
  var bar = document.querySelector(".topbar");
  var progress = document.querySelector(".progress span");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main .section"));

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.classList.toggle("scrolled", window.scrollY > 8);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ")";

    var current = "";
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= 120) current = s.id;
    });
    if (window.scrollY >= max - 2) current = "contact";
    if (current === "education" || current === "recognition") current = "skills";
    links.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Count-up for the impact numbers.
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) return;
    var start = null, dur = 1400;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Reveal elements as they enter the viewport.
  // Checked on scroll rather than with IntersectionObserver so that a jump
  // (anchor link, restored scroll position) never leaves content hidden.
  var pending = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  function reveal() {
    var limit = window.innerHeight * 0.94;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top > limit) return true;
      el.classList.add("in");
      var num = el.querySelector("[data-count]");
      if (num) countUp(num);
      return false;
    });
    if (!pending.length) window.removeEventListener("scroll", reveal);
  }
  if (reduceMotion) {
    pending.forEach(function (el) { el.classList.add("in"); });
  } else {
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
    reveal();
  }

  // Typed focus line in the hero.
  var typed = document.querySelector(".typed");
  if (typed && !reduceMotion) {
    var words = ["agent orchestration", "MCP tool servers", "retrieval & reranking", "LLM inference with vLLM", "evals & guardrails", "AWS · Kubernetes · Terraform"];
    var w = 0, i = words[0].length, deleting = true;
    function tick() {
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; w = (w + 1) % words.length; }
      } else {
        i++;
        if (i >= words[w].length) deleting = true;
      }
      typed.textContent = words[w].slice(0, i);
      setTimeout(tick, deleting && i === words[w].length ? 1800 : deleting ? 35 : 65);
    }
    setTimeout(tick, 1800);
  }

  // Figure viewer for the paper galleries.
  var box = document.querySelector(".lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector(".lightbox-cap");
    document.querySelectorAll(".thumb").forEach(function (t) {
      t.addEventListener("click", function () {
        boxImg.src = t.getAttribute("data-full");
        boxImg.alt = t.querySelector("img").alt;
        boxCap.textContent = t.getAttribute("data-caption");
        box.showModal();
      });
    });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  } else {
    // No <dialog> support: open the image itself.
    document.querySelectorAll(".thumb").forEach(function (t) {
      t.addEventListener("click", function () { window.open(t.getAttribute("data-full"), "_blank", "noopener"); });
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
