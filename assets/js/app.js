/* ============================================================
   مناحل الثنيان — سلوك الموقع
   الهيدر والتذييل يُبنيان من هنا مرة واحدة لكل الصفحات.
   ============================================================ */
(function () {
  "use strict";

  var S = window.SITE, C = window.CATEGORIES, P = window.PRODUCTS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var catName = function (id) { var c = C.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ""; };
  var money = function (n) { return n.toLocaleString("en-US") + " " + S.currency; };
  var hasPrice = function (p) { return p.price != null; };
  var priceText = function (p) { return hasPrice(p) ? money(p.price) : "السعر عند الطلب"; };
  var imgPath = function (p, card) { return "assets/img/products/" + p.img + (card ? "-card" : "") + ".jpg"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };

  /* ---------------- أيقونات ---------------- */
  var I = {
    cart: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.2l2.4 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    phone: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5L17 13l4 1.5v3a2.5 2.5 0 0 1-2.7 2.5A17 17 0 0 1 4 5.7 2.5 2.5 0 0 1 6.5 3z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.2.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.9.8 2.4.7 2.8.6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2z"/></svg>',
    pin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    flask: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.5 15h9"/></svg>',
    truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    leaf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4c0 9-5 14-13 14H4c0-9 5-14 13-14z"/><path d="M4 20c3-6 7-9 12-11"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    chev: '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    jar: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 6h14M18 6v5h12V6"/><path d="M15 11h18v24a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z"/><path d="M15 22h18"/></svg>',
    mail: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    clock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  var LOGO = '<svg class="logo-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
    '<path d="M24 2.5l18.6 10.75v21.5L24 45.5 5.4 34.75v-21.5z" fill="#fdf8ef" stroke="#b5842f" stroke-width="1.6"/>' +
    '<path d="M24 8.6l13.2 7.6v15.6L24 39.4 10.8 31.8V16.2z" fill="none" stroke="#e0c391" stroke-width="1"/>' +
    '<circle cx="19" cy="21.5" r="3.1" fill="#b5842f"/><circle cx="29" cy="21.5" r="3.1" fill="#b5842f"/>' +
    '<circle cx="24" cy="28.5" r="3.1" fill="#8d6520"/>' +
    '<path d="M21.5 20.2c.8-1.1 1.7-1.6 2.5-1.6s1.7.5 2.5 1.6" stroke="#8d6520" stroke-width="1.1" stroke-linecap="round"/>' +
    '</svg>';

  /* ---------------- السلة ---------------- */
  var KEY = "althunian.cart.v1", mem = [];
  function readCart() {
    try { var r = localStorage.getItem(KEY); return r ? JSON.parse(r) : []; }
    catch (e) { return mem; }
  }
  function writeCart(items) {
    mem = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    paintCount();
  }
  function addToCart(id, qty) {
    var p = byId(id); if (!p || p.soldOut || !hasPrice(p)) return;
    var items = readCart(), hit = items.filter(function (i) { return i.id === id; })[0];
    if (hit) hit.qty = Math.min(99, hit.qty + (qty || 1));
    else items.push({ id: id, qty: qty || 1 });
    writeCart(items); toast("تمت إضافة «" + p.name + "» إلى السلة");
  }
  function setQty(id, qty) {
    var items = readCart();
    items = items.map(function (i) { return i.id === id ? { id: id, qty: Math.max(0, Math.min(99, qty)) } : i; })
                 .filter(function (i) { return i.qty > 0; });
    writeCart(items);
  }
  function removeItem(id) { writeCart(readCart().filter(function (i) { return i.id !== id; })); }
  function cartCount() { return readCart().reduce(function (a, i) { return byId(i.id) ? a + i.qty : a; }, 0); }
  function cartLines() {
    return readCart().map(function (i) { var p = byId(i.id); return p && hasPrice(p) ? { p: p, qty: i.qty, total: p.price * i.qty } : null; }).filter(Boolean);
  }
  function cartTotal() { return cartLines().reduce(function (a, l) { return a + l.total; }, 0); }
  function paintCount() {
    var n = cartCount();
    $$(".cart-count").forEach(function (el) { el.textContent = n; el.classList.toggle("on", n > 0); });
  }

  function toast(msg) {
    var t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------------- الهيدر والتذييل ---------------- */
  var NAV = [
    { href: "index.html", label: "الرئيسية", page: "home" },
    { href: "shop.html", label: "المتجر", page: "shop" },
    { href: "category-saudi-honey.html", label: "العسل السعودي", page: "saudi-honey" },
    { href: "category-blends.html", label: "الخلطات", page: "blends" },
    { href: "category-hive.html", label: "منتجات الخلية", page: "hive" },
    { href: "category-pantry.html", label: "المؤونة", page: "pantry" },
    { href: "about.html", label: "عن المناحل", page: "about" },
    { href: "contact.html", label: "تواصل", page: "contact" }
  ];
  var pageKey = document.body.dataset.page || "";

  function buildHeader() {
    var host = $("#site-header"); if (!host) return;
    var nav = NAV.map(function (n) {
      var cur = (n.page === pageKey || (pageKey === "category" && (document.body.dataset.id || "") === n.page)) ? ' aria-current="page"' : "";
      return '<a href="' + n.href + '"' + cur + '>' + n.label + "</a>";
    }).join("");
    host.innerHTML =
      '<div class="announce"><div class="container">' +
        '<span>' + I.shield + " شهادتا ISO 22000 و ISO 9001</span><span class=\"dot\"></span>" +
        "<span>" + I.flask + " فحص مخبري لكل دفعة</span><span class=\"dot\"></span>" +
        "<span>" + I.truck + " توصيل داخل المملكة العربية السعودية</span>" +
      "</div></div>" +
      '<header class="site-header"><div class="container header-in">' +
        '<a class="logo" href="index.html" aria-label="' + esc(S.brand) + ' — الصفحة الرئيسية">' + LOGO +
          '<span class="logo-text"><span class="logo-name">' + esc(S.brand) + '</span><span class="logo-sub">' + esc(S.brandEn) + "</span></span></a>" +
        '<nav class="nav" aria-label="التنقل الرئيسي">' + nav + "</nav>" +
        '<div class="header-actions">' +
          '<a class="icon-btn" href="cart.html" aria-label="سلة الطلبات">' + I.cart + '<span class="cart-count">0</span></a>' +
          '<button class="icon-btn burger" id="burger" aria-label="القائمة" aria-expanded="false">' + I.menu + "</button>" +
        "</div>" +
      "</div></header>" +
      '<div class="mobile-nav" id="mnav" aria-hidden="true"><div class="scrim" data-close></div>' +
        '<div class="panel"><div class="panel-head"><span class="logo-name">' + esc(S.brand) + '</span>' +
        '<button class="icon-btn" data-close aria-label="إغلاق">' + I.close + "</button></div>" +
        nav.replace(/<a /g, '<a data-close ') +
        '<a href="cart.html" data-close style="border-bottom:0;color:var(--gold-d)">سلة الطلبات</a>' +
        '<a class="btn btn-wa" style="margin-top:auto" href="' + waLink("مرحبًا، أرغب في الاستفسار عن منتجات مناحل الثنيان.") + '" target="_blank" rel="noopener">' + I.wa + " تواصل واتساب</a>" +
        "</div></div>";
    paintCount();
  }

  function buildFooter() {
    var host = $("#site-footer"); if (!host) return;
    var cats = C.map(function (c) { return '<li><a href="' + catHref(c) + '">' + esc(c.name) + "</a></li>"; }).join("");
    var legal = [
      ["shipping.html", "الشحن والتوصيل"], ["returns.html", "الاستبدال والإرجاع"],
      ["privacy.html", "سياسة الخصوصية"], ["terms.html", "الشروط والأحكام"], ["faq.html", "الأسئلة الشائعة"]
    ].map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("");
    var legalIds = [S.vatNumber ? '<li>الرقم الضريبي: ' + esc(S.vatNumber) + "</li>" : "",
                    S.crNumber ? '<li>السجل التجاري: ' + esc(S.crNumber) + "</li>" : ""].join("");
    host.innerHTML =
      '<footer class="site-footer"><div class="container">' +
        '<div class="f-grid">' +
          '<div class="f-brand"><div class="logo">' + LOGO + '<span class="logo-text"><span class="logo-name">' + esc(S.brand) + '</span><span class="logo-sub">' + esc(S.brandEn) + "</span></span></div>" +
            "<p>" + esc(S.tagline) + ". أعسال سعودية وخلطات عسل مختارة، في عبوات أنيقة تليق بجودة ما نقدّمه وبثقة عملائنا.</p></div>" +
          '<div><div class="f-title">التسوق</div><ul class="f-links"><li><a href="shop.html">كل المنتجات</a></li>' + cats + "</ul></div>" +
          '<div><div class="f-title">المتجر</div><ul class="f-links"><li><a href="about.html">عن المناحل</a></li><li><a href="contact.html">تواصل معنا</a></li>' + legal + "</ul></div>" +
          '<div><div class="f-title">تواصل</div><ul class="f-contact">' +
            "<li>" + I.pin + '<span><a class="f-map" href="' + esc(mapUrl()) + '" target="_blank" rel="noopener" aria-label="افتح موقع المعرض على الخريطة">' + esc(S.address) + "</a></span></li>" +
            "<li>" + I.phone + '<span><a href="tel:' + S.phones[0] + '" dir="ltr">' + S.phones[0] + "</a></span></li>" +
            "<li>" + I.phone + '<span><a href="tel:' + S.phones[1] + '" dir="ltr">' + S.phones[1] + "</a></span></li>" +
            "<li>" + I.mail + '<span><a href="mailto:' + S.email + '" dir="ltr">' + S.email + "</a></span></li>" +
          "</ul>" + (legalIds ? '<ul class="f-links" style="margin-top:10px">' + legalIds + "</ul>" : "") + "</div>" +
        "</div>" +
        '<div class="f-bottom"><span>© ' + new Date().getFullYear() + " " + esc(S.brand) + " — جميع الحقوق محفوظة.</span>" +
          '<span class="f-pay"><span>مدى</span><span>Visa</span><span>Mastercard</span><span>Apple Pay</span><span>الدفع عند الاستلام</span></span>' +
          '<span class="f-credit">Designed by <a href="https://mahmoudabas-dev.github.io/" target="_blank" rel="noopener noreferrer" aria-label="TED WEB"><b>TED WEB</b></a></span>' +
        "</div>" +
      "</div></footer>";
  }

  function buildFab() {
    if (pageKey === "cart") return;
    var a = document.createElement("a");
    a.className = "fab"; a.href = waLink("مرحبًا، أرغب في الاستفسار عن منتجات مناحل الثنيان.");
    a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "تواصل معنا على واتساب");
    a.innerHTML = I.wa + " <span>اطلب عبر واتساب</span>";
    document.body.appendChild(a);
  }

  function waLink(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }

  function webpOf(u) { return u.replace(/\.jpg$/i, ".webp"); }
  function pic(src, alt, attrs) {
    return '<picture><source type="image/webp" srcset="' + webpOf(src) + '"><img src="' + src + '" alt="' + alt + '"' + (attrs || "") + "></picture>";
  }
  /* روابط ثابتة (تُولَّد صفحاتها مسبقًا) — تعمل بلا JavaScript وللزواحف */
  function pdpHref(p) { return "product-" + (p && p.id ? p.id : p) + ".html"; }
  function catHref(c) { return "category-" + (c && c.id ? c.id : c) + ".html"; }

  /* رابط الخريطة: يُبنى من mapQuery في data.js (نص العنوان، بلا إحداثيات مخترعة) */
  function mapUrl() {
    var q = S.mapQuery || S.address || "";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  }

  /* ---------------- عناصر مشتركة ---------------- */
  function placeholder(p, small) {
    return '<div class="p-placeholder"><div class="ph-in">' + I.jar +
      (small ? "" : '<span>صورة المنتج قريبًا</span>') + "</div></div>";
  }
  function productCard(p) {
    var media = p.img
      ? pic(imgPath(p, true), esc(p.name), ' width="520" height="520" loading="lazy" decoding="async"')
      : placeholder(p);
    return '<article class="p-card">' +
      '<a class="p-media" href="' + pdpHref(p) + '">' + media +
        (p.soldOut ? '<span class="p-badge out">نفدت الكمية</span>' : "") + "</a>" +
      '<div class="p-body"><span class="p-cat">' + esc(p.brand && p.brand !== p.name ? p.brand : catName(p.cat)) + "</span>" +
        '<h3 class="p-title"><a href="' + pdpHref(p) + '">' + esc(p.name) + "</a></h3>" +
        '<div class="p-foot"><span class="p-price"><b' + (hasPrice(p) ? "" : ' class="ask"') + ">" + esc(priceText(p)) + "</b><small>" + esc(p.weight) + "</small></span>" +
        (p.soldOut
          ? '<span class="p-out">غير متوفر</span>'
          : hasPrice(p)
            ? '<button class="p-add" data-add="' + p.id + '" aria-label="أضف ' + esc(p.name) + ' إلى السلة">' + I.plus + "</button>"
            : '<a class="p-ask" target="_blank" rel="noopener" href="' + waLink("مرحبًا، أرغب بمعرفة سعر: " + p.name) + '">اسأل</a>') +
        "</div></div></article>";
  }

  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.getAttribute("data-add"), 1); }
    var close = e.target.closest("[data-close]");
    if (close) { var m = $("#mnav"); if (m) { m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); } }
    var burger = e.target.closest("#burger");
    if (burger) { var mm = $("#mnav"); if (mm) { mm.classList.add("open"); mm.setAttribute("aria-hidden", "false"); burger.setAttribute("aria-expanded", "true"); } }
  });

  window.APP = { addToCart: addToCart, setQty: setQty, removeItem: removeItem, cartLines: cartLines, cartTotal: cartTotal,
                 cartCount: cartCount, money: money, byId: byId, imgPath: imgPath, placeholder: placeholder,
                 productCard: productCard, catName: catName, hasPrice: hasPrice, priceText: priceText, waLink: waLink, mapUrl: mapUrl, pic: pic, pdpHref: pdpHref, catHref: catHref, toast: toast, esc: esc, I: I, paintCount: paintCount, buildHeader: buildHeader, buildFooter: buildFooter };
})();
