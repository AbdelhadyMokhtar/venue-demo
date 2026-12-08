(function () {
  "use strict";

  var WA_NUMBER = "201159722749";

  function money(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  /* ---------- booking calculator ---------- */
  var form = document.getElementById("bookForm");
  var selPackage = document.getElementById("fPackage");
  var inGuests = document.getElementById("fGuests");
  var inDate = document.getElementById("fDate");
  var inName = document.getElementById("fName");
  var inPhone = document.getElementById("fPhone");
  var outTotal = document.getElementById("fTotal");
  var outNote = document.getElementById("fNote");
  var addons = Array.prototype.slice.call(
    document.querySelectorAll(".addons input[type=checkbox]")
  );

  function packageData() {
    var parts = selPackage.value.split("|");
    return { price: Number(parts[0]), included: Number(parts[1]), name: parts[2] };
  }

  function chosenAddons() {
    return addons.filter(function (c) { return c.checked; }).map(function (c) {
      var p = c.value.split("|");
      return { price: Number(p[0]), name: p[1] };
    });
  }

  function compute() {
    var pkg = packageData();
    var guests = Math.max(20, Math.min(800, Number(inGuests.value) || 0));
    var extraGuests = Math.max(0, guests - pkg.included);
    var extraCost = extraGuests * 120;
    var addCost = chosenAddons().reduce(function (s, a) { return s + a.price; }, 0);
    return {
      pkg: pkg, guests: guests, extraGuests: extraGuests,
      extraCost: extraCost, addCost: addCost,
      total: pkg.price + extraCost + addCost
    };
  }

  function update() {
    var r = compute();
    outTotal.textContent = money(r.total) + " ج.م";
    var bits = ["الباقة " + money(r.pkg.price)];
    if (r.extraGuests > 0) {
      bits.push(r.extraGuests + " ضيف زيادة (" + money(r.extraCost) + ")");
    } else {
      bits.push("الضيوف داخل عدد الباقة");
    }
    if (r.addCost > 0) bits.push("إضافات " + money(r.addCost));
    outNote.textContent = bits.join(" + ") + ".";
  }

  if (form && selPackage) {
    [selPackage, inGuests].forEach(function (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    });
    addons.forEach(function (c) { c.addEventListener("change", update); });
    update();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = compute();
      var name = (inName.value || "").trim();
      var phone = (inPhone.value || "").trim();
      if (!name) { inName.focus(); inName.reportValidity && inName.setCustomValidity(""); return; }
      var lines = [
        "مرحبًا دار الياسمين،",
        "عايز أحجز معاينة للقاعة.",
        "",
        "الباقة: " + r.pkg.name,
        "عدد الضيوف: " + r.guests,
        "التاريخ المقترح: " + (inDate.value || "لسه مش محدد"),
        "إضافات: " + (chosenAddons().length ? chosenAddons().map(function (a) { return a.name; }).join("، ") : "بدون"),
        "السعر التقديري: " + money(r.total) + " ج.م",
        "",
        "الاسم: " + name,
        "الموبايل: " + (phone || "—")
      ];
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    });
  }

  /* ---------- package cards prefill ---------- */
  var cards = document.querySelectorAll(".card [data-wa]");
  Array.prototype.forEach.call(cards, function (btn) {
    btn.addEventListener("click", function () {
      var wanted = btn.getAttribute("data-wa");
      Array.prototype.forEach.call(selPackage.options, function (opt) {
        if (opt.value.split("|")[2] === wanted) selPackage.value = opt.value;
      });
      update();
    });
  });

  /* ---------- generic whatsapp buttons ---------- */
  var generic = document.querySelectorAll("[data-wa]:not(.card [data-wa])");
  Array.prototype.forEach.call(generic, function (el) {
    var msg = "مرحبًا دار الياسمين، عايز أعرف تفاصيل أكتر عن باقات القاعة والمعاينة.";
    el.setAttribute("href", waLink(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ---------- reveal on scroll ---------- */
  var targets = document.querySelectorAll(".sec, .trust, .card, .shot, .steps li");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(targets, function (t) {
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  /* ---------- motion: stagger reveal, count-up, price pulse ---------- */
  (function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    Array.prototype.forEach.call(
      document.querySelectorAll(".cards,.trust-in,.gallery,.steps,.svc-grid,.grid-products,.rows,.chips,.faq"),
      function (g) {
        Array.prototype.forEach.call(g.children, function (c, i) {
          c.style.setProperty("--d", Math.min(i * 80, 480) + "ms");
        });
      }
    );

    function animate(el) {
      var box = el.querySelector("bdi") || el;
      var m = (box.textContent || "").trim().match(/^([0-9,]{1,12})(\s*\+)?$/);
      if (!m) return;
      var target = Number(m[1].replace(/,/g, ""));
      if (!isFinite(target) || target <= 0) return;
      var suffix = m[2] ? "+" : "";
      if (reduce) { box.textContent = target.toLocaleString("en-US") + suffix; return; }
      var t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1000);
        var e = 1 - Math.pow(1 - p, 3);
        box.textContent = Math.round(target * e).toLocaleString("en-US") + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    var counters = document.querySelectorAll(".trust-item b,.price span,.svc-price b");
    if ("IntersectionObserver" in window && counters.length) {
      var cio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { animate(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      Array.prototype.forEach.call(counters, function (c) { cio.observe(c); });
    }

    function pulse(el) {
      if (!el || reduce) return;
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }
    var total = document.getElementById("fTotal") || document.getElementById("fPrice");
    if (total && !reduce && window.MutationObserver) {
      new MutationObserver(function () { pulse(total); })
        .observe(total, { childList: true, characterData: true, subtree: true });
    }
  })();

  /* slider output + live total */
  (function () {
    var g = document.getElementById("fGuests"), out = document.getElementById("fGuestsOut");
    if (g && out) {
      var sync = function () { out.textContent = g.value; };
      g.addEventListener("input", sync);
      sync();
    }
  })();
})();
