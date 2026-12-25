/* ============================================================
   مناحل الثنيان — عرض الصفحات
   ============================================================ */
(function () {
  "use strict";
  var A = window.APP, S = window.SITE, C = window.CATEGORIES, P = window.PRODUCTS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = A.esc, money = A.money, I = A.I;
  var page = document.body.dataset.page;

  /* مجموعات داخل القسم: تُبنى من cat.groups وتُرسم بعناوين فرعية */
  function groupedHTML(list, cat) {
    if (!cat || !cat.groups) return null;
    var used = {};
    var out = cat.groups.map(function (g) {
      var items = list.filter(function (p) { return p.sub === g.id; });
      if (!items.length) return "";
      items.forEach(function (p) { used[p.id] = 1; });
      return '<section class="grp"><div class="grp-head"><h2>' + esc(g.name) + '</h2><span>' + items.length + ' منتجات</span></div>' +
        '<div class="grid-products">' + items.map(A.productCard).join("") + "</div></section>";
    }).join("");
    var rest = list.filter(function (p) { return !used[p.id]; });
    if (rest.length) out += '<section class="grp"><div class="grid-products">' + rest.map(A.productCard).join("") + "</div></section>";
    return out;
  }
  function paintGrid(box, list, cat, emptyHTML) {
    if (!box) return;
    var g = groupedHTML(list, cat);
    if (g !== null && list.length) {
      box.innerHTML = g;
      box.classList.remove("grid-products");
      box.classList.add("grp-wrap");
    } else {
      box.classList.add("grid-products");
      box.classList.remove("grp-wrap");
      box.innerHTML = list.length ? list.map(A.productCard).join("") : emptyHTML;
    }
  }

  A.buildHeader(); A.buildFooter();
  if (page !== "cart") {
    var fab = document.createElement("a");
    fab.className = "fab"; fab.target = "_blank"; fab.rel = "noopener";
    fab.href = A.waLink("مرحبًا، أرغب في الاستفسار عن منتجات مناحل الثنيان.");
    fab.innerHTML = I.wa + " <span>اطلب عبر واتساب</span>";
    document.body.appendChild(fab);
  }
  A.paintCount();

  /* ---------------- الرئيسية ---------------- */
  if (page === "home") {
    var hero = A.byId("sider-saudi");
    if ($("#hero-shot") && hero) {
      $("#hero-shot").innerHTML =
        A.pic(A.imgPath(hero), esc(hero.name), ' width="1000" height="1000" fetchpriority="high" decoding="async"') +
        '<span class="hero-tag">' + I.shield + " فحص مخبري لكل دفعة</span>" +
        '<div class="hero-price"><small>' + esc(hero.name) + " · " + esc(hero.weight) + "</small><b>" + money(hero.price) + "</b></div>" +
        '<span class="hero-note">' + I.check + " عبوة زجاجية محكمة</span>";
    }
    if ($("#home-cats")) {
      $("#home-cats").innerHTML = C.map(function (c) {
        return '<a class="cat-card" href="' + A.catHref(c) + '">' +
          A.pic("assets/img/products/" + c.img + "-card.jpg", esc(c.name), ' width="520" height="520" loading="lazy" decoding="async"') +
          '<div class="cat-body"><h3>' + esc(c.name) + "</h3><p>" + esc(c.desc) + "</p>" +
          '<span class="go">تسوّق القسم ' + I.arrow + "</span></div></a>";
      }).join("");
    }
    if ($("#home-featured")) {
      $("#home-featured").innerHTML = P.filter(function (p) { return p.featured; }).slice(0, 4).map(A.productCard).join("");
    }
    if ($("#home-story")) {
      $("#home-story").innerHTML = '<img src="assets/img/products/samr.jpg" alt="عبوة عسل السمر من مناحل الثنيان">';
    }
    if ($("#home-count")) { $("#home-count").textContent = P.length; }
    if ($("#stat-products")) { $("#stat-products").textContent = P.length; }
  }

  /* ---------------- المتجر ---------------- */
  if (page === "shop") {
    var pre = new URLSearchParams(location.search).get("c");
    var state = { cat: (pre && C.some(function (c) { return c.id === pre; })) ? pre : "all", sort: "featured", q: "" };
    var grid = $("#shop-grid");
    function render() {
      var list = P.slice();
      if (state.cat !== "all") list = list.filter(function (p) { return p.cat === state.cat; });
      if (state.q) list = list.filter(function (p) { return (p.name + " " + p.short).indexOf(state.q) > -1; });
      var pv = function (x) { return x.price == null ? 1e9 : x.price; };
      if (state.sort === "low") list.sort(function (a, b) { return pv(a) - pv(b); });
      else if (state.sort === "high") list.sort(function (a, b) { return pv(b) - pv(a); });
      else list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
      var activeCat = state.cat === "all" ? null : C.filter(function (c) { return c.id === state.cat; })[0];
      paintGrid(grid, list, activeCat,
        '<div class="empty" style="grid-column:1/-1">' + I.search + "<p>لا توجد منتجات مطابقة. جرّب كلمة أخرى أو تصفّح كل المنتجات.</p></div>");
      var n = $("#shop-count"); if (n) n.textContent = list.length;
    }
    if ($("#shop-chips")) {
      $("#shop-chips").innerHTML = '<button class="chip' + (state.cat === "all" ? " active" : "") + '" data-cat="all">كل المنتجات</button>' +
        C.map(function (c) { return '<button class="chip' + (state.cat === c.id ? " active" : "") + '" data-cat="' + c.id + '">' + esc(c.name) + "</button>"; }).join("");
      $("#shop-chips").addEventListener("click", function (e) {
        var b = e.target.closest("[data-cat]"); if (!b) return;
        state.cat = b.getAttribute("data-cat");
        $$(".chip", $("#shop-chips")).forEach(function (x) { x.classList.toggle("active", x === b); });
        render();
      });
    }
    if ($("#shop-sort")) $("#shop-sort").addEventListener("change", function () { state.sort = this.value; render(); });
    if ($("#shop-search")) $("#shop-search").addEventListener("input", function () { state.q = this.value.trim(); render(); });
    render();
  }

  /* ---------------- صفحة القسم ---------------- */
  if (page === "category") {
    var id = new URLSearchParams(location.search).get("c") || document.body.dataset.id || C[0].id;
    var cat = C.filter(function (c) { return c.id === id; })[0] || C[0];
    var list = P.filter(function (p) { return p.cat === cat.id; });
    document.title = cat.name + " | " + S.brand;
    if ($("#cat-title")) $("#cat-title").textContent = cat.name;
    if ($("#cat-desc")) $("#cat-desc").textContent = cat.desc;
    if ($("#cat-count")) $("#cat-count").textContent = list.length + " منتجات";
    if ($("#cat-crumb")) $("#cat-crumb").textContent = cat.name;
    paintGrid($("#cat-grid"), list, cat, '<div class="empty" style="grid-column:1/-1">' + I.leaf + "<p>لا توجد منتجات في هذا القسم بعد.</p></div>");
    if ($("#cat-other")) {
      $("#cat-other").innerHTML = C.filter(function (c) { return c.id !== cat.id; }).map(function (c) {
        return '<a class="chip" href="' + A.catHref(c) + '">' + esc(c.name) + "</a>";
      }).join("");
    }
  }

  /* ---------------- صفحة المنتج ---------------- */
  if (page === "product") {
    var pid = new URLSearchParams(location.search).get("id") || document.body.dataset.id;
    var p = A.byId(pid) || P[0];
    document.title = p.name + " | " + S.brand;
    var media = p.img
      ? '<div class="pdp-shot">' + A.pic(A.imgPath(p), esc(p.name), ' id="pdp-img" width="1000" height="1000"') + "</div>" +
        ((p.gallery && p.gallery.length > 1)
          ? '<div class="pdp-thumbs">' + p.gallery.map(function (g, i) {
              var full = "assets/img/products/" + g, thumb = full.replace(/\.(jpe?g|png|webp)$/i, "-card.jpg");
              return '<button class="' + (i === 0 ? "active" : "") + '" data-src="' + full + '"><img src="' + thumb + '" alt=""></button>';
            }).join("") + "</div>"
          : "")
      : '<div class="pdp-shot" style="position:relative;aspect-ratio:1/1">' + A.placeholder(p) + "</div>";
    var head = $("#pdp-head");
    if (head) head.innerHTML =
      '<div class="container"><nav class="crumbs" aria-label="مسار التنقل">' +
        '<a href="index.html">الرئيسية</a><span class="sep">/</span><a href="shop.html">المتجر</a><span class="sep">/</span>' +
        '<a href="' + A.catHref(p.cat) + '">' + esc(A.catName(p.cat)) + '</a><span class="sep">/</span><span>' + esc(p.name) + "</span></nav></div>";
    var root = $("#pdp");
    if (root) root.innerHTML =
      '<div class="pdp-media">' + media + "</div>" +
      '<div class="pdp-info">' +
        '<span class="pdp-cat">' + esc(A.catName(p.cat)) + "</span>" +
        "<h1>" + esc(p.name) + "</h1>" +
        ((p.nameEn || (p.brand && p.brand !== p.name)) ? '<p class="pdp-en">' + (p.nameEn ? '<span dir="ltr">' + esc(p.nameEn) + "</span>" : "") + (p.brand && p.brand !== p.name ? (p.nameEn ? " · " : "") + "العلامة: " + esc(p.brand) : "") + "</p>" : "") +
        '<div class="pdp-price"><b' + (A.hasPrice(p) ? "" : ' class="ask"') + ">" + esc(A.priceText(p)) + "</b><small>" +
          (p.weight ? esc(p.weight) + " · " : "") + (A.hasPrice(p) ? esc(S.vatNote) : "تواصل معنا عبر واتساب لتحديد السعر") + "</small></div>" +
        '<p class="pdp-desc">' + esc(p.desc) + "</p>" +
        (p.soldOut
          ? '<p class="p-out" style="margin-bottom:18px">نفدت الكمية حاليًا — تواصل معنا لمعرفة موعد التوفير.</p>'
          : !A.hasPrice(p)
          ? ""
          : '<div class="opt-row"><div class="qty"><button data-q="-1" aria-label="تقليل الكمية">' + I.minus + '</button>' +
            '<input id="qty" type="text" value="1" inputmode="numeric" aria-label="الكمية"><button data-q="1" aria-label="زيادة الكمية">' + I.plus + "</button></div>" +
            "<span style=\"font-size:.85rem;color:var(--green);font-weight:600\">" + I.check + " متوفر للطلب</span></div>") +
        '<div class="pdp-actions">' +
          (!A.hasPrice(p)
            ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + A.waLink("مرحبًا، أرغب بمعرفة سعر: " + p.name) + '">' + I.wa + " اسأل عن السعر" + "</a>"
            : p.soldOut
            ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + A.waLink("مرحبًا، أرغب بمعرفة موعد توفّر: " + p.name) + '">' + I.wa + " اسأل عن التوفّر</a>"
            : '<button class="btn btn-primary" id="pdp-add">' + I.cart + " أضف إلى السلة</button>" +
              '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + A.waLink("مرحبًا، أرغب بطلب: " + p.name + " (" + p.weight + ") — " + money(p.price)) + '">' + I.wa + " اطلب عبر واتساب</a>") +
        "</div>" +
        '<p class="pdp-ship">' + I.truck + " " + esc(S.shippingNote) + "</p>" +
        '<ul class="pdp-trust">' +
          "<li>" + I.shield + " شهادتا ISO 22000 و ISO 9001</li>" +
          "<li>" + I.flask + " فحص مخبري لكل دفعة</li>" +
          "<li>" + I.truck + " توصيل داخل المملكة</li>" +
          "<li>" + I.leaf + " عبوة زجاجية تحفظ الجودة</li>" +
        "</ul>" +
        '<div class="accordion">' +
          accItem("الوصف", "<p>" + esc(p.desc) + "</p>", true) +
          accItem("العبوة والتخزين", "<ul>" + p.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>") +
          accItem("التوصيل والاسترجاع", "<p>" + esc(S.shippingNote) + "</p><p>للاطلاع على التفاصيل: <a href=\"shipping.html\" style=\"color:var(--gold-d)\">سياسة الشحن</a> و<a href=\"returns.html\" style=\"color:var(--gold-d)\">سياسة الاستبدال والإرجاع</a>.</p>") +
        "</div>" +
      "</div>";

    if ($("#pdp-add")) {
      $("#pdp-add").addEventListener("click", function () { A.addToCart(p.id, parseInt($("#qty").value, 10) || 1); });
    }
    $$("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        var el = $("#qty"), v = parseInt(el.value, 10) || 1;
        v = Math.max(1, Math.min(99, v + parseInt(b.getAttribute("data-q"), 10)));
        el.value = v;
      });
    });
    $$(".pdp-thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".pdp-thumbs button").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      });
    });
    var rel = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    if (!rel.length) rel = P.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    if ($("#related")) $("#related").innerHTML = rel.map(A.productCard).join("");

    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    var canonEl = document.querySelector('link[rel="canonical"]');
    var ldBase = canonEl ? canonEl.href.replace(/[^/]+$/, "") : location.origin + location.pathname.replace(/[^/]+$/, "");
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Product", name: p.name,
      description: p.short, brand: { "@type": "Brand", name: S.brand },
      url: canonEl ? canonEl.href : undefined,
      image: p.img ? ldBase + A.imgPath(p) : undefined,
      offers: A.hasPrice(p) ? { "@type": "Offer", priceCurrency: "SAR", price: p.price,
        availability: p.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } : undefined
    });
    document.head.appendChild(ld);
  }

  function accItem(title, body, open) {
    return '<div class="acc-item' + (open ? " open" : "") + '"><button class="acc-btn" type="button">' + esc(title) + I.chev +
      '</button><div class="acc-panel"><div class="in">' + body + "</div></div></div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".acc-btn"); if (!b) return;
    b.parentElement.classList.toggle("open");
  });

  /* ---------------- السلة ---------------- */
  if (page === "cart") {
    var root = $("#cart-root");
    function draw() {
      var lines = A.cartLines(), total = A.cartTotal();
      if (!lines.length) {
        root.innerHTML = '<div class="empty" style="grid-column:1/-1;background:var(--white);border:1px solid var(--line);border-radius:22px">' +
          I.cart + "<h2 style=\"font-family:var(--font-body);font-size:1.2rem;margin-bottom:6px\">سلتك فارغة</h2>" +
          '<p>لم تُضف أي منتج بعد. تصفّح تشكيلة العسل واختر ما يناسبك.</p>' +
          '<a class="btn btn-primary" style="margin-top:16px" href="shop.html">تصفّح المتجر</a></div>';
        return;
      }
      var rows = lines.map(function (l) {
        return '<div class="cart-row">' +
          (l.p.img ? A.pic(A.imgPath(l.p, true), esc(l.p.name), ' width="80" height="80" loading="lazy" decoding="async"') : '<div class="ph">' + I.jar + "</div>") +
          "<div><h3>" + esc(l.p.name) + '</h3><div class="meta">' + esc(l.p.weight) + " · " + money(l.p.price) + " للعبوة</div></div>" +
          '<div class="qty"><button data-minus="' + l.p.id + '" aria-label="تقليل">' + I.minus + '</button>' +
            '<input type="text" value="' + l.qty + '" data-qty="' + l.p.id + '" aria-label="الكمية" inputmode="numeric">' +
            '<button data-plus="' + l.p.id + '" aria-label="زيادة">' + I.plus + "</button></div>" +
          '<div class="line-total">' + money(l.total) + "</div>" +
          '<button class="cart-remove" data-remove="' + l.p.id + '" aria-label="حذف">' + I.trash + "</button>" +
        "</div>";
      }).join("");
      root.innerHTML =
        '<div class="cart-list">' + rows + "</div>" +
        '<div class="checkout-form">' +
          '<h2 style="font-size:1.25rem;margin-bottom:6px">بيانات التوصيل</h2>' +
          '<p style="font-size:.88rem;color:var(--muted);margin-bottom:14px">نرسل الطلب عبر واتساب مع بياناتك، ويؤكّد الفريق السعر النهائي وخيار التوصيل. لا يُخصم أي مبلغ الآن.</p>' +
          '<div class="form-grid">' +
            field("name", "الاسم الكامل", "text", "مثال: محمد العتيبي") +
            field("phone", "رقم الجوال", "tel", "05XXXXXXXX") +
            field("city", "المدينة", "text", "الرياض") +
            field("district", "الحي", "text", "مثال: الملقا") +
            field("address", "العنوان التفصيلي", "text", "الشارع، رقم المبنى", true) +
            field("notes", "ملاحظات على الطلب (اختياري)", "text", "", true) +
          "</div></div>" +
        '<div class="summary"><h2>ملخص الطلب</h2>' +
          '<div class="sum-row"><span>عدد العبوات</span><span>' + A.cartCount() + "</span></div>" +
          '<div class="sum-row"><span>المجموع</span><span>' + money(total) + "</span></div>" +
          '<div class="sum-row"><span>التوصيل</span><span>يُحدَّد عند التأكيد</span></div>' +
          '<div class="sum-row total"><span>الإجمالي</span><span>' + money(total) + "</span></div>" +
          '<div class="hint">' + esc(S.vatNote) + "</div>" +
          '<p class="hint" style="margin-top:8px">لا يتم الدفع على الموقع. يُرسل الطلب عبر واتساب لمراجعة التفاصيل والتأكيد، ثم يُتَّفق على طريقة الدفع والتوصيل.</p>' +
          '<a class="btn btn-ghost btn-block" href="shop.html" style="margin-top:16px">متابعة التسوق</a>' +
          '<button type="button" class="btn btn-wa btn-block" id="checkout">' + I.wa + " إتمام الطلب عبر واتساب</button>" +
        "</div>";
      bind();
    }
    function field(id, label, type, ph, full) {
      return '<div class="field' + (full ? " full" : "") + '" id="f-' + id + '"><label for="' + id + '">' + label + "</label>" +
        '<input id="' + id + '" type="' + type + '" placeholder="' + ph + '" aria-describedby="e-' + id + '"><span class="err" id="e-' + id + '">هذا الحقل مطلوب</span></div>';
    }
    function bind() {
      $$("[data-plus]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-plus"); var l = A.cartLines().filter(function (x) { return x.p.id === id; })[0]; A.setQty(id, l.qty + 1); draw(); }; });
      $$("[data-minus]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-minus"); var l = A.cartLines().filter(function (x) { return x.p.id === id; })[0]; A.setQty(id, l.qty - 1); draw(); }; });
      $$("[data-remove]").forEach(function (b) { b.onclick = function () { A.removeItem(b.getAttribute("data-remove")); draw(); }; });
      $$("[data-qty]").forEach(function (inp) {
        inp.onchange = function () { A.setQty(inp.getAttribute("data-qty"), parseInt(inp.value, 10) || 1); draw(); };
      });
      var btn = $("#checkout");
      if (btn) btn.onclick = function () {
        var need = ["name", "phone", "city", "district", "address"], ok = true;
        need.forEach(function (id) {
          var f = $("#f-" + id), v = $("#" + id).value.trim();
          var bad = !v || (id === "phone" && !/^0?5\d{8}$/.test(v.replace(/\s|-/g, "")));
          f.classList.toggle("invalid", bad);
          $("#" + id).setAttribute("aria-invalid", bad ? "true" : "false");
          if (bad) ok = false;
        });
        if (!ok) { A.toast("أكمل بيانات التوصيل أولًا"); $("#f-name").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        var lines = A.cartLines();
        var msg = "طلب جديد من موقع مناحل الثنيان\n" +
          "———————————\n" +
          "الاسم: " + $("#name").value.trim() + "\n" +
          "الجوال: " + $("#phone").value.trim() + "\n" +
          "المدينة: " + $("#city").value.trim() + "\n" +
          "الحي: " + $("#district").value.trim() + "\n" +
          "العنوان: " + $("#address").value.trim() + "\n" +
          ($("#notes").value.trim() ? "ملاحظات: " + $("#notes").value.trim() + "\n" : "") +
          "———————————\n" + "المنتجات:\n" +
          lines.map(function (l, i) { return (i + 1) + ") " + l.p.name + " — " + l.p.weight + " × " + l.qty + " = " + money(l.total); }).join("\n") +
          "\n———————————\n" + "الإجمالي: " + money(A.cartTotal()) + "\n" + S.vatNote;
        window.open(A.waLink(msg), "_blank");
      };
    }
    draw();
  }
})();
