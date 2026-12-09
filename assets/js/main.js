/* Ali Rammal — portfolio interactions. No dependencies. */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- which projects use which tool ---------- */
  var PROJECTS = {
    cfos: "c-FOS nuclei segmentation",
    evidence: "evidence-driven-ml",
    kunitz: "Kunitz domain detection",
    signal: "Signal peptide prediction",
    methylation: "DNA methylation (450K arrays)",
    digitalis: "Foxglove reference genome",
    clinical: "Lab method comparison & DIGICARE"
  };
  var SKILLS = {
    python: { name: "Python", used: ["cfos", "evidence", "kunitz", "signal"] },
    r: { name: "R", used: ["methylation"] },
    bash: { name: "Bash", used: ["kunitz"] },
    pytorch: { name: "PyTorch", used: ["cfos", "signal"] },
    sklearn: { name: "scikit-learn", used: ["cfos", "signal", "kunitz"] },
    numpy: { name: "NumPy", used: ["cfos", "evidence", "kunitz", "signal"] },
    pandas: { name: "pandas", used: ["cfos", "kunitz", "signal"] },
    seaborn: { name: "seaborn", used: ["kunitz", "signal"] },
    optuna: { name: "Optuna", used: ["signal"] },
    bioconductor: { name: "Bioconductor · minfi", used: ["methylation"] },
    hmmer: { name: "HMMER", used: ["kunitz"] },
    mmseqs2: { name: "MMseqs2", used: ["kunitz", "signal"] },
    blast: { name: "BLAST", used: ["kunitz"] },
    nextflow: { name: "Nextflow", cert: { id: "cert-nextflow", label: "Nextflow Run · Seqera" } }
  };

  /* ---------- light/dark toggle: the site always opens in light; a dark choice lasts for the visit ---------- */
  var html = document.documentElement;
  var themeBtn = $(".theme-switch");
  function isDark() { return html.getAttribute("data-theme") === "dark"; }
  function syncThemeBtn() { themeBtn.setAttribute("aria-checked", String(isDark())); }
  themeBtn.addEventListener("click", function () {
    if (isDark()) html.removeAttribute("data-theme"); else html.setAttribute("data-theme", "dark");
    try { sessionStorage.setItem("theme", isDark() ? "dark" : "light"); } catch (e) { /* storage blocked: nothing to remember */ }
    syncThemeBtn();
  });
  syncThemeBtn();

  /* ---------- footer year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- scroll-spy: the bar under the nav follows the current section ---------- */
  var nav = $(".nav");
  var indicator = $(".nav__indicator");
  var navLinks = $$('.nav a[href^="#"]');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var active = null;

  var desktop = window.matchMedia("(min-width: 1025px)");

  function moveIndicator(link) {
    if (!link || !desktop.matches) { indicator.style.opacity = "0"; return; }
    indicator.style.opacity = "1";
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = "translateX(" + link.offsetLeft + "px)";
  }

  /* ---------- burger menu (phones and tablets) ---------- */
  var menuBtn = $(".menu-btn");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });
  var onBreakpoint = function () { setMenu(false); moveIndicator(active); };
  if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint); else desktop.addListener(onBreakpoint);

  function updateSpy() {
    var line = window.innerHeight * 0.35;
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (s && s.getBoundingClientRect().top <= line) current = i;
    }
    // at the very bottom, the last section is the current one
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    var link = current === null ? null : navLinks[current];
    if (link !== active) {
      if (active) active.classList.remove("is-active");
      if (link) link.classList.add("is-active");
      active = link;
      moveIndicator(link);
    }
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; updateSpy(); }); }
  }, { passive: true });
  window.addEventListener("resize", function () { moveIndicator(active); });
  updateSpy();

  /* ---------- reveal panels on scroll ---------- */
  if ("IntersectionObserver" in window && !reduceMotion) {
    document.documentElement.classList.add("has-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    $$(".panel").forEach(function (p) { io.observe(p); });
  }

  /* ---------- open a project from a link or the URL hash ---------- */
  function openProject(hash) {
    if (!hash || hash.indexOf("#p-") !== 0) return null;
    var el = document.getElementById(hash.slice(1));
    if (el && el.tagName === "DETAILS") el.open = true;
    return el;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#p-"]');
    if (a) openProject(a.getAttribute("href"));
  });
  window.addEventListener("hashchange", function () { openProject(location.hash); });
  var initial = openProject(location.hash);
  if (initial) requestAnimationFrame(function () { initial.scrollIntoView(); });

  /* ---------- close a project from its bottom, without moving what is on screen ----------
     The card's bottom edge is kept where it was, so the content below does not jump. */
  $$("[data-close-project]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var d = btn.closest("details");
      if (!d) return;
      var before = d.getBoundingClientRect().bottom;
      d.open = false;
      var after = d.getBoundingClientRect().bottom;
      window.scrollBy({ top: after - before, left: 0, behavior: "instant" });
      $("summary", d).focus({ preventScroll: true });
    });
  });

  /* ---------- lightbox ---------- */
  var box = $("#lightbox");
  if (box && typeof box.showModal === "function") {
    var boxImg = $("img", box), boxCap = $("[data-caption]", box), boxLink = $("[data-link]", box);
    var lastFocus = null;
    var openBox = function (src, alt, caption, link) {
      lastFocus = document.activeElement;
      boxImg.src = src;
      boxImg.alt = alt || "";
      boxCap.textContent = caption || "";
      if (link) { boxLink.href = link; boxLink.hidden = false; } else { boxLink.hidden = true; boxLink.removeAttribute("href"); }
      box.showModal();
    };
    document.addEventListener("click", function (e) {
      var zoom = e.target.closest && e.target.closest("[data-zoom]");
      if (zoom) {
        var img = $("img", zoom), fig = zoom.closest("figure"), cap = fig ? $("figcaption", fig) : null;
        openBox(img.currentSrc || img.src, img.alt, cap ? cap.textContent : "", null);
        return;
      }
      var cert = e.target.closest && e.target.closest("[data-lightbox-src]");
      if (cert) openBox(cert.dataset.lightboxSrc, cert.dataset.lightboxAlt, cert.dataset.lightboxCaption, cert.dataset.lightboxLink);
    });
    $("[data-close]", box).addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
    box.addEventListener("close", function () {
      boxImg.removeAttribute("src");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  /* ---------- skills popover ---------- */
  var pop = $("#skill-pop");
  var current = null;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  $$("button.chip[data-skill]").forEach(function (b) {
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", "skill-pop");
  });

  function closePop(returnFocus) {
    if (!current) return;
    pop.hidden = true;
    current.setAttribute("aria-expanded", "false");
    if (returnFocus) current.focus();
    current = null;
  }
  function placePop(btn) {
    var r = btn.getBoundingClientRect(), w = pop.offsetWidth;
    var left = r.left + window.scrollX;
    var maxLeft = window.scrollX + document.documentElement.clientWidth - w - 16;
    pop.style.left = Math.max(window.scrollX + 16, Math.min(left, maxLeft)) + "px";
    pop.style.top = (r.bottom + window.scrollY + 8) + "px";
  }
  function openPop(btn) {
    var s = SKILLS[btn.dataset.skill];
    if (!s) return;
    var html = '<button class="skill-pop__close" type="button" aria-label="Close">×</button><h4 id="skill-pop-title">' + esc(s.name) + "</h4>";
    if (s.used) {
      html += "<p>Used in</p><ul>" + s.used.map(function (id) {
        return '<li><a class="arrow-link" href="#p-' + id + '">' + esc(PROJECTS[id]) + "</a></li>";
      }).join("") + "</ul>";
    }
    if (s.cert) html += '<p>Certified</p><ul><li><a class="arrow-link" href="#' + s.cert.id + '">' + esc(s.cert.label) + "</a></li></ul>";
    pop.innerHTML = html;
    pop.hidden = false;
    placePop(btn);
    btn.setAttribute("aria-expanded", "true");
    current = btn;
    $(".skill-pop__close", pop).addEventListener("click", function () { closePop(true); });
  }
  /* open on mouse hover too; a short grace period lets the pointer move into the popover */
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  var closeTimer = null;
  function cancelClose() { if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; } }
  function scheduleClose() { cancelClose(); closeTimer = setTimeout(function () { closePop(false); }, 250); }
  $$("button.chip[data-skill]").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch" || !canHover.matches) return;
      cancelClose();
      if (current !== b) { closePop(false); openPop(b); }
    });
    b.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "touch" && current === b) scheduleClose();
    });
  });
  pop.addEventListener("pointerenter", cancelClose);
  pop.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") scheduleClose(); });

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("button.chip[data-skill]");
    if (btn) {
      cancelClose();
      if (current === btn) {
        // with a mouse the popover is already open from hovering: keep it; on touch, a second tap closes it
        if (!canHover.matches) closePop(false);
        return;
      }
      closePop(false);
      openPop(btn);
      return;
    }
    if (current && (!pop.contains(e.target) || (e.target.closest && e.target.closest("#skill-pop a")))) closePop(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) closePop(true); });
  window.addEventListener("resize", function () { if (current) placePop(current); });
})();
