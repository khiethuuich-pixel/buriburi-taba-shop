/* ==========================================================================
   BURI BURI TABA — Storefront Interactive Logic
   Pure Vanilla JS · Persistent Cart · Promo Codes · Squish Sound (Web Audio)
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.SHOP_CONFIG;
  const PRODUCTS = window.PRODUCTS;
  const CATEGORIES = window.CATEGORIES;

  const STORAGE_KEYS = {
    cart: "buriburi_cart_v1",
    orders: "buriburi_orders_v1",
    promo: "buriburi_promo_v1",
    squish: "buriburi_squish_count_v1"
  };

  const state = {
    category: "all",
    search: "",
    sort: "featured",
    cart: loadJSON(STORAGE_KEYS.cart, []),
    promoCode: loadJSON(STORAGE_KEYS.promo, ""),
    orders: loadJSON(STORAGE_KEYS.orders, []),
    squishCount: Number(loadJSON(STORAGE_KEYS.squish, 0)) || 0,
    soundOn: false,
    quoteIdx: 0,
    activeDetailProduct: null,
    activeDetailScent: "",
    activeDetailQty: 1
  };

  /* -------------------- Utilities -------------------- */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN").format(Math.max(0, Math.round(amount))) + "đ";
  }

  function escapeHTML(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function findProduct(id) {
    return PRODUCTS.find((p) => p.id === id) || null;
  }

  /* -------------------- Optional Squish Pop Sound (Web Audio) -------------------- */
  let audioCtx = null;
  function playSquishPop() {
    if (!state.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Fail silently if audio blocked
    }
  }

  /* -------------------- Toast -------------------- */
  function showToast(msg) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  /* -------------------- Render Filters & Products -------------------- */
  function renderFilters() {
    const wrap = document.getElementById("filter-pills");
    wrap.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.id === "all"
        ? PRODUCTS.length
        : PRODUCTS.filter((p) => p.category === cat.id).length;
      const active = state.category === cat.id ? " is-active" : "";
      return `
        <button
          type="button"
          class="filter-pill${active}"
          role="tab"
          aria-selected="${state.category === cat.id}"
          data-cat="${cat.id}"
        >
          <span>${escapeHTML(cat.label)}</span>
          <span class="count">(${count})</span>
        </button>
      `;
    }).join("");

    wrap.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        renderFilters();
        renderProducts();
      });
    });
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.texture} ${p.shortDesc} ${p.category}`.toLowerCase();
      return hay.includes(q);
    });

    if (state.sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === "softness") {
      list = [...list].sort((a, b) => b.softness - a.softness || a.featuredRank - b.featuredRank);
    } else {
      list = [...list].sort((a, b) => a.featuredRank - b.featuredRank);
    }
    return list;
  }

  function renderSoftnessDots(score) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<span class="softness-dot${i <= score ? " filled" : ""}"></span>`;
    }
    return html;
  }

  function renderProducts() {
    const grid = document.getElementById("product-grid");
    const items = getFilteredProducts();

    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Chưa tìm thấy bé taba nào khớp rồi!</h3>
          <p>Thử gõ từ khóa ngắn hơn như "heo", "chân mèo", "phô mai" hoặc xem tất cả mẫu nhé.</p>
          <button type="button" id="reset-filter-btn" class="btn btn-yellow btn-sm">Xem tất cả sản phẩm</button>
        </div>
      `;
      document.getElementById("reset-filter-btn").addEventListener("click", () => {
        state.category = "all";
        state.search = "";
        document.getElementById("search-input").value = "";
        renderFilters();
        renderProducts();
      });
      return;
    }

    const canWide = state.category === "all" && !state.search.trim() && state.sort === "featured";

    grid.innerHTML = items.map((p) => {
      const wideClass = p.isWide && canWide ? " is-wide" : "";
      const badgeClass = p.badgeStyle ? `tag-${p.badgeStyle}` : "tag-yellow";
      const badgeHTML = p.badge
        ? `<span class="product-tag ${badgeClass}">${escapeHTML(p.badge)}</span>`
        : "";
      const oldPriceHTML = p.originalPrice
        ? `<span class="price-old">${formatVND(p.originalPrice)}</span>`
        : "";
      const includesHTML = p.includes && p.isWide && canWide
        ? `<ul class="combo-includes">${p.includes.map((line) => `<li>${escapeHTML(line)}</li>`).join("")}</ul>`
        : "";

      return `
        <article class="product-card${wideClass}">
          <div class="product-media" data-open-detail="${p.id}" role="button" tabindex="0" aria-label="Xem chi tiết ${escapeHTML(p.name)}">
            ${badgeHTML}
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
          </div>
          <div class="product-body">
            <span class="product-texture">${escapeHTML(p.texture)}</span>
            <h3 class="product-name" data-open-detail="${p.id}">${escapeHTML(p.name)}</h3>
            <p class="product-desc">${escapeHTML(p.shortDesc)}</p>
            ${includesHTML}
            <div class="softness-row" aria-label="Độ mềm ${p.softness} trên 5">
              <span>Độ mềm</span>
              <span class="softness-dots">${renderSoftnessDots(p.softness)}</span>
            </div>
            <div class="product-foot">
              <div class="price-group">
                <span class="price-current">${formatVND(p.price)}</span>
                ${oldPriceHTML}
              </div>
              <button type="button" class="add-btn" data-quick-add="${p.id}">
                + Thêm giỏ
              </button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-open-detail]").forEach((el) => {
      el.addEventListener("click", () => openDetailModal(el.dataset.openDetail));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetailModal(el.dataset.openDetail);
        }
      });
    });

    grid.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = findProduct(btn.dataset.quickAdd);
        if (!prod) return;
        addToCart(prod.id, prod.scents[0], 1);
      });
    });
  }

  /* -------------------- Reviews, FAQs & Footer -------------------- */
  function renderReviews() {
    const wrap = document.getElementById("reviews-grid");
    wrap.innerHTML = window.REVIEWS.map((r) => `
      <article class="review-card">
        <div class="review-stars" aria-label="${r.rating} trên 5 sao">${"★".repeat(r.rating)}</div>
        <p class="review-text">“${escapeHTML(r.text)}”</p>
        <div class="review-meta">
          <div class="review-author">${escapeHTML(r.author)} &middot; ${escapeHTML(r.location)}</div>
          <div class="review-prod">Đã mua: ${escapeHTML(r.product)}</div>
        </div>
      </article>
    `).join("");
  }

  function renderFaqs() {
    const wrap = document.getElementById("faq-list");
    wrap.innerHTML = window.FAQS.map((item, idx) => `
      <div class="faq-item${idx === 0 ? " is-open" : ""}">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0}">
          <span>${escapeHTML(item.q)}</span>
          <span class="faq-plus" aria-hidden="true">+</span>
        </button>
        <div class="faq-panel">${escapeHTML(item.a)}</div>
      </div>
    `).join("");

    wrap.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function renderFooterContact() {
    const ul = document.getElementById("footer-contact");
    const zaloUrl = `https://zalo.me/${encodeURIComponent(CFG.zalo)}`;
    ul.innerHTML = `
      <li>SĐT / Zalo: <a href="${zaloUrl}" target="_blank" rel="noopener">${escapeHTML(CFG.phone)}</a></li>
      <li>Fanpage: <a href="${escapeHTML(CFG.facebook)}" target="_blank" rel="noopener">Facebook ${escapeHTML(CFG.shopName)}</a></li>
      <li>TikTok: <a href="${escapeHTML(CFG.tiktok)}" target="_blank" rel="noopener">TikTok ${escapeHTML(CFG.shopName)}</a></li>
      <li>${escapeHTML(CFG.address)}</li>
    `;
    const faqBtn = document.getElementById("faq-zalo-btn");
    if (faqBtn) {
      faqBtn.href = zaloUrl;
      faqBtn.target = "_blank";
      faqBtn.rel = "noopener";
      faqBtn.textContent = "Nhắn Zalo tư vấn";
    }
  }

  /* -------------------- Cart Calculations -------------------- */
  function getCartTotals() {
    let subtotal = 0;
    let totalQty = 0;
    for (const item of state.cart) {
      const p = findProduct(item.id);
      if (!p) continue;
      subtotal += p.price * item.qty;
      totalQty += item.qty;
    }

    let discount = 0;
    let appliedPromo = null;
    let promoError = "";

    const code = (state.promoCode || "").trim().toUpperCase();
    if (code) {
      const rule = CFG.promoCodes[code];
      if (!rule) {
        promoError = "Mã giảm giá chưa đúng (thử: BURIBURI10, CUSHIN20, FREESHIP)";
      } else if (subtotal < rule.minOrder) {
        promoError = `Đơn tối thiểu ${formatVND(rule.minOrder)} để dùng mã ${code}`;
      } else {
        appliedPromo = { code, ...rule };
        if (rule.type === "percent") {
          discount = Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100));
        } else if (rule.type === "fixed") {
          discount = rule.value;
        }
      }
    }

    const freeShipByAmount = subtotal >= CFG.freeshipThreshold;
    const freeShipByPromo = appliedPromo && appliedPromo.type === "freeship";
    const shipping = totalQty === 0 || freeShipByAmount || freeShipByPromo ? 0 : CFG.defaultShippingFee;
    const total = Math.max(0, subtotal - discount + shipping);

    return {
      subtotal,
      totalQty,
      discount,
      shipping,
      total,
      freeShipByAmount,
      freeShipByPromo,
      appliedPromo,
      promoError
    };
  }

  function addToCart(productId, scent, qty) {
    const prod = findProduct(productId);
    if (!prod) return;
    const selectedScent = scent || prod.scents[0];
    const existing = state.cart.find((c) => c.id === productId && c.scent === selectedScent);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ id: productId, scent: selectedScent, qty });
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateCartUI(true);
    playSquishPop();
    showToast(`Đã thêm "${prod.name}" vào giỏ!`);
  }

  function changeCartQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart.splice(index, 1);
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateCartUI(false);
    playSquishPop();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateCartUI(false);
  }

  function updateCartUI(bounce) {
    const totals = getCartTotals();
    const badge = document.getElementById("cart-count");
    badge.textContent = String(totals.totalQty);
    document.getElementById("drawer-count").textContent = String(totals.totalQty);

    if (bounce) {
      badge.classList.remove("badge-bounce");
      void badge.offsetWidth;
      badge.classList.add("badge-bounce");
    }

    // Freeship bar
    const bar = document.getElementById("freeship-bar");
    const text = document.getElementById("freeship-text");
    const fill = document.getElementById("freeship-fill");
    const pct = Math.min(100, Math.round((totals.subtotal / CFG.freeshipThreshold) * 100));
    fill.style.width = (totals.freeShipByPromo ? 100 : pct) + "%";

    if (totals.freeShipByAmount || totals.freeShipByPromo) {
      bar.classList.add("is-done");
      text.textContent = totals.freeShipByPromo
        ? "Đã áp dụng mã FREESHIP — Miễn phí giao hàng!"
        : "Chúc mừng! Đơn của bạn đã được Freeship toàn quốc!";
    } else {
      bar.classList.remove("is-done");
      const remain = CFG.freeshipThreshold - totals.subtotal;
      text.textContent = `Mua thêm ${formatVND(remain)} để được Freeship toàn quốc!`;
    }

    // Cart items list
    const wrap = document.getElementById("cart-items");
    if (!state.cart.length) {
      wrap.innerHTML = `
        <div class="cart-empty">
          <img src="assets/img/owner_buriburi.jpg" alt="Heo Buri Tabadi đang chờ bạn chọn taba" />
          <p><strong>Giỏ hàng đang trống trơn~</strong></p>
          <p style="font-size:13px; margin-top:4px;">Buri Tabadi gợi ý bạn rước 1 bé Heo Hiệp Sĩ hoặc Chân Mèo Đào nhé!</p>
        </div>
      `;
    } else {
      wrap.innerHTML = state.cart.map((item, idx) => {
        const p = findProduct(item.id);
        if (!p) return "";
        return `
          <div class="cart-item">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" class="cart-item-img" />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <span class="cart-item-name">${escapeHTML(p.name)}</span>
                <button type="button" class="remove-btn" data-remove="${idx}">Xóa</button>
              </div>
              <div class="cart-item-scent">Phân loại: ${escapeHTML(item.scent)}</div>
              <div class="cart-item-bottom">
                <div class="qty-stepper">
                  <button type="button" data-dec="${idx}" aria-label="Giảm số lượng">-</button>
                  <span>${item.qty}</span>
                  <button type="button" data-inc="${idx}" aria-label="Tăng số lượng">+</button>
                </div>
                <span class="cart-item-price">${formatVND(p.price * item.qty)}</span>
              </div>
            </div>
          </div>
        `;
      }).join("");

      wrap.querySelectorAll("[data-dec]").forEach((b) =>
        b.addEventListener("click", () => changeCartQty(Number(b.dataset.dec), -1))
      );
      wrap.querySelectorAll("[data-inc]").forEach((b) =>
        b.addEventListener("click", () => changeCartQty(Number(b.dataset.inc), 1))
      );
      wrap.querySelectorAll("[data-remove]").forEach((b) =>
        b.addEventListener("click", () => removeCartItem(Number(b.dataset.remove)))
      );
    }

    // Promo feedback
    const promoInput = document.getElementById("promo-input");
    const promoMsg = document.getElementById("promo-msg");
    if (document.activeElement !== promoInput) {
      promoInput.value = state.promoCode || "";
    }
    if (totals.appliedPromo) {
      promoMsg.className = "promo-msg ok";
      promoMsg.textContent = `✓ Đã áp dụng ${totals.appliedPromo.code}: ${totals.appliedPromo.label}`;
    } else if (totals.promoError) {
      promoMsg.className = "promo-msg err";
      promoMsg.textContent = totals.promoError;
    } else {
      promoMsg.className = "promo-msg";
      promoMsg.textContent = "";
    }

    // Summary numbers
    document.getElementById("cart-subtotal").textContent = formatVND(totals.subtotal);
    const discRow = document.getElementById("cart-discount-row");
    if (totals.discount > 0) {
      discRow.style.display = "flex";
      document.getElementById("cart-discount").textContent = "-" + formatVND(totals.discount);
    } else {
      discRow.style.display = "none";
    }
    document.getElementById("cart-shipping").textContent = totals.totalQty === 0
      ? "0đ"
      : (totals.shipping === 0 ? "Miễn phí" : formatVND(totals.shipping));
    document.getElementById("cart-total").textContent = formatVND(totals.total);

    const checkoutBtn = document.getElementById("checkout-open-btn");
    checkoutBtn.disabled = totals.totalQty === 0;
    checkoutBtn.style.opacity = totals.totalQty === 0 ? "0.55" : "1";
  }

  /* -------------------- Overlay / Drawer / Modal Controls -------------------- */
  const backdrop = document.getElementById("backdrop");
  const cartDrawer = document.getElementById("cart-drawer");
  const detailModal = document.getElementById("detail-modal");
  const checkoutModal = document.getElementById("checkout-modal");
  const ordersModal = document.getElementById("orders-modal");

  function closeAllOverlays() {
    backdrop.classList.remove("is-open");
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    [detailModal, checkoutModal, ordersModal].forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  }

  function openOverlay(el) {
    closeAllOverlays();
    backdrop.classList.add("is-open");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  /* -------------------- Product Detail Modal -------------------- */
  function openDetailModal(productId) {
    const p = findProduct(productId);
    if (!p) return;
    state.activeDetailProduct = p;
    state.activeDetailScent = p.scents[0];
    state.activeDetailQty = 1;

    const oldPriceHTML = p.originalPrice
      ? `<span class="price-old">${formatVND(p.originalPrice)}</span>`
      : "";

    const includesHTML = p.includes
      ? `<ul class="combo-includes" style="margin-bottom:14px">${p.includes.map((l) => `<li>${escapeHTML(l)}</li>`).join("")}</ul>`
      : "";

    document.getElementById("detail-content").innerHTML = `
      <div class="detail-grid">
        <div class="detail-media">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
        </div>
        <div class="detail-content">
          <span class="product-texture">${escapeHTML(p.texture)}</span>
          <h2 id="detail-title" class="detail-title">${escapeHTML(p.name)}</h2>
          <div class="detail-prices">
            <span class="price-current">${formatVND(p.price)}</span>
            ${oldPriceHTML}
          </div>
          <p class="detail-desc">${escapeHTML(p.fullDesc)}</p>
          ${includesHTML}
          <div class="detail-specs">
            <div class="spec-pill"><span>Kích thước</span><strong>${escapeHTML(p.size)}</strong></div>
            <div class="spec-pill"><span>Trọng lượng</span><strong>${escapeHTML(p.weight)}</strong></div>
            <div class="spec-pill"><span>Độ mềm dẻo</span><strong>${p.softness}/5 siêu êm</strong></div>
            <div class="spec-pill"><span>Tình trạng</span><strong>Còn ${p.stock} bé</strong></div>
          </div>
          <div class="scent-label">Chọn mùi hương / phân loại:</div>
          <div id="detail-scents" class="scent-pills">
            ${p.scents.map((sc, i) => `
              <button type="button" class="scent-pill${i === 0 ? " is-active" : ""}" data-scent="${escapeHTML(sc)}">${escapeHTML(sc)}</button>
            `).join("")}
          </div>
          <div class="detail-actions">
            <div class="qty-stepper" style="height:44px">
              <button type="button" id="detail-dec" aria-label="Giảm số lượng" style="height:42px;width:34px">-</button>
              <span id="detail-qty" style="min-width:28px">1</span>
              <button type="button" id="detail-inc" aria-label="Tăng số lượng" style="height:42px;width:34px">+</button>
            </div>
            <button type="button" id="detail-add-btn" class="btn btn-primary" style="flex:1">
              Thêm vào giỏ
            </button>
          </div>
          <p class="detail-care">Tặng kèm túi zip dày chống bụi &amp; sticker Heo Buri Tabadi cho mọi đơn.</p>
        </div>
      </div>
    `;

    document.querySelectorAll("#detail-scents .scent-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#detail-scents .scent-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.activeDetailScent = btn.dataset.scent;
      });
    });

    document.getElementById("detail-dec").addEventListener("click", () => {
      state.activeDetailQty = Math.max(1, state.activeDetailQty - 1);
      document.getElementById("detail-qty").textContent = String(state.activeDetailQty);
    });
    document.getElementById("detail-inc").addEventListener("click", () => {
      state.activeDetailQty = Math.min(p.stock, state.activeDetailQty + 1);
      document.getElementById("detail-qty").textContent = String(state.activeDetailQty);
    });
    document.getElementById("detail-add-btn").addEventListener("click", () => {
      addToCart(p.id, state.activeDetailScent, state.activeDetailQty);
      closeAllOverlays();
      openOverlay(cartDrawer);
    });

    openOverlay(detailModal);
  }

  /* -------------------- Checkout Modal -------------------- */
  function openCheckoutModal() {
    if (!state.cart.length) {
      showToast("Giỏ hàng đang trống — chọn 1 bé taba trước nhé!");
      return;
    }
    const totals = getCartTotals();
    const linesHTML = state.cart.map((c) => {
      const p = findProduct(c.id);
      if (!p) return "";
      return `<div class="summary-line"><span>${c.qty}× ${escapeHTML(p.name)} (${escapeHTML(c.scent)})</span><span>${formatVND(p.price * c.qty)}</span></div>`;
    }).join("");

    document.getElementById("checkout-body").innerHTML = `
      <h2 id="checkout-heading" class="modal-heading">Chốt đơn Buri Tabadi</h2>
      <p class="modal-lead">Điền thông tin nhận hàng để tiệm đóng gói ngay kèm sticker quà tặng.</p>

      <form id="checkout-form">
        <div class="form-grid">
          <div class="field" style="margin-bottom:0">
            <label for="co-name">Họ tên người nhận *</label>
            <input id="co-name" name="name" type="text" required placeholder="VD: Nguyễn Minh Anh" />
          </div>
          <div class="field" style="margin-bottom:0">
            <label for="co-phone">Số điện thoại / Zalo *</label>
            <input id="co-phone" name="phone" type="tel" required pattern="[0-9 +()-]{8,15}" placeholder="VD: 0912 345 678" />
          </div>
        </div>

        <div class="field">
          <label for="co-address">Địa chỉ giao hàng *</label>
          <input id="co-address" name="address" type="text" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP" />
        </div>

        <div class="field">
          <label for="co-note">Ghi chú (viết thiệp quà tặng / giờ nhận hàng)</label>
          <textarea id="co-note" name="note" placeholder="VD: Gói quà sinh nhật, ghi lời chúc dễ thương giúp mình nha..."></textarea>
        </div>

        <div class="scent-label">Phương thức thanh toán</div>
        <div class="pay-methods">
          <label class="pay-option is-selected" data-pay="cod">
            <input type="radio" name="payment" value="COD" checked />
            <span>Thanh toán khi nhận hàng (COD)</span>
          </label>
          <label class="pay-option" data-pay="bank">
            <input type="radio" name="payment" value="BANK" />
            <span>Chuyển khoản ngân hàng</span>
          </label>
        </div>

        <div id="bank-box" class="bank-box">
          <strong>${escapeHTML(CFG.bank.bankName)}</strong><br />
          STK: <strong>${escapeHTML(CFG.bank.accountNumber)}</strong> &middot; Chủ TK: <strong>${escapeHTML(CFG.bank.accountName)}</strong><br />
          Nội dung: <em>Mã đơn + SĐT người nhận</em>
        </div>

        <div class="checkout-summary">
          ${linesHTML}
          ${totals.discount > 0 ? `<div class="summary-line discount"><span>Mã ${escapeHTML(totals.appliedPromo.code)}</span><span>-${formatVND(totals.discount)}</span></div>` : ""}
          <div class="summary-line"><span>Vận chuyển</span><span>${totals.shipping === 0 ? "Miễn phí" : formatVND(totals.shipping)}</span></div>
          <div class="summary-line total"><span>Cần thanh toán</span><span>${formatVND(totals.total)}</span></div>
        </div>

        <button type="submit" class="btn btn-primary btn-full">Xác nhận tạo đơn hàng</button>
        <p class="demo-note">Web chạy tĩnh trên GitHub Pages — đơn tạo sẽ lưu tại máy &amp; xuất tin nhắn để gửi Zalo/Facebook cho shop.</p>
      </form>
    `;

    const form = document.getElementById("checkout-form");
    const payLabels = form.querySelectorAll(".pay-option");
    const bankBox = document.getElementById("bank-box");

    payLabels.forEach((lbl) => {
      lbl.addEventListener("change", () => {
        payLabels.forEach((l) => l.classList.remove("is-selected"));
        lbl.classList.add("is-selected");
        bankBox.classList.toggle("is-visible", lbl.dataset.pay === "bank");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const orderId = "BURI-" + Math.floor(1000 + Math.random() * 9000);
      const orderItems = state.cart.map((c) => {
        const p = findProduct(c.id);
        return `${c.qty}x ${p ? p.name : c.id} (${c.scent}) - ${formatVND((p ? p.price : 0) * c.qty)}`;
      });
      const paymentLabel = fd.get("payment") === "BANK" ? "Chuyển khoản ngân hàng" : "Thanh toán khi nhận hàng (COD)";
      const createdAt = new Date().toLocaleString("vi-VN");

      const summaryText = [
        `ĐƠN HÀNG ${orderId} - ${CFG.shopName}`,
        `Thời gian: ${createdAt}`,
        `Khách hàng: ${fd.get("name")} (${fd.get("phone")})`,
        `Địa chỉ: ${fd.get("address")}`,
        fd.get("note") ? `Ghi chú: ${fd.get("note")}` : null,
        `Thanh toán: ${paymentLabel}`,
        `---`,
        ...orderItems,
        totals.discount > 0 ? `Giảm giá (${totals.appliedPromo.code}): -${formatVND(totals.discount)}` : null,
        `Ship: ${totals.shipping === 0 ? "Miễn phí" : formatVND(totals.shipping)}`,
        `TỔNG CỘNG: ${formatVND(totals.total)}`
      ].filter(Boolean).join("\n");

      state.orders.unshift({
        id: orderId,
        createdAt,
        total: totals.total,
        customer: String(fd.get("name")),
        summaryText
      });
      saveJSON(STORAGE_KEYS.orders, state.orders.slice(0, 15));

      // Clear cart after confirming
      state.cart = [];
      state.promoCode = "";
      saveJSON(STORAGE_KEYS.cart, state.cart);
      saveJSON(STORAGE_KEYS.promo, state.promoCode);
      updateCartUI(false);
      playSquishPop();

      renderOrderSuccess(orderId, summaryText);
    });

    openOverlay(checkoutModal);
  }

  function renderOrderSuccess(orderId, summaryText) {
    document.getElementById("checkout-body").innerHTML = `
      <div class="success-box">
        <img src="assets/img/owner_buriburi.jpg" alt="Heo Buri Tabadi cảm ơn bạn" style="width:108px;margin:0 auto 6px;mix-blend-mode:multiply;" />
        <h2 id="checkout-heading" class="modal-heading" style="padding-right:0">Chốt đơn thành công!</h2>
        <div class="success-code">${escapeHTML(orderId)}</div>
        <p class="modal-lead">Sao chép nội dung đơn bên dưới và gửi qua Zalo/Facebook để shop xác nhận &amp; đi đơn sớm nhé!</p>
        <pre class="order-preview">${escapeHTML(summaryText)}</pre>
        <div class="success-actions">
          <button id="copy-order-btn" type="button" class="btn btn-yellow">Sao chép đơn hàng</button>
          <a href="https://zalo.me/${encodeURIComponent(CFG.zalo)}" target="_blank" rel="noopener" class="btn btn-primary">Gửi qua Zalo</a>
        </div>
      </div>
    `;

    document.getElementById("copy-order-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        showToast("Đã sao chép nội dung đơn hàng!");
      } catch {
        showToast("Bạn hãy chọn và sao chép nội dung đơn nhé!");
      }
    });
  }

  /* -------------------- Order History Modal -------------------- */
  function openOrdersModal() {
    const list = document.getElementById("orders-list");
    if (!state.orders.length) {
      list.innerHTML = `<p style="color:var(--ink-soft);padding:18px 0;text-align:center;">Bạn chưa tạo đơn hàng nào trên thiết bị này.</p>`;
    } else {
      list.innerHTML = state.orders.map((o, idx) => `
        <div class="history-item">
          <div class="history-head">
            <span>${escapeHTML(o.id)} &middot; ${escapeHTML(o.customer)}</span>
            <span style="color:var(--pink-deep)">${formatVND(o.total)}</span>
          </div>
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:8px;">${escapeHTML(o.createdAt)}</div>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-history="${idx}">Sao chép lại đơn</button>
        </div>
      `).join("");

      list.querySelectorAll("[data-copy-history]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const ord = state.orders[Number(btn.dataset.copyHistory)];
          if (!ord) return;
          try {
            await navigator.clipboard.writeText(ord.summaryText);
            showToast(`Đã sao chép đơn ${ord.id}!`);
          } catch {
            showToast("Không sao chép tự động được.");
          }
        });
      });
    }
    openOverlay(ordersModal);
  }

  /* -------------------- Playful Mascot Squish Interactions -------------------- */
  function triggerSquishAnim(el) {
    el.classList.remove("is-squishing");
    void el.offsetWidth;
    el.classList.add("is-squishing");
    playSquishPop();
  }

  function incrementSquishCounter() {
    state.squishCount += 1;
    saveJSON(STORAGE_KEYS.squish, state.squishCount);
    document.getElementById("squish-count").textContent = String(state.squishCount);
  }

  function wireEvents() {
    // Sound toggle
    const soundBtn = document.getElementById("sound-toggle");
    const soundLabel = document.getElementById("sound-label");
    soundBtn.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      soundBtn.setAttribute("aria-pressed", String(state.soundOn));
      soundBtn.classList.toggle("is-active", state.soundOn);
      soundLabel.textContent = state.soundOn ? "Âm: Bật" : "Âm: Tắt";
      if (state.soundOn) {
        playSquishPop();
        showToast("Đã bật tiếng bóp squishy!");
      }
    });

    // Hero pig interactive speech
    const heroStage = document.getElementById("hero-pig-stage");
    const heroBubble = document.getElementById("hero-bubble");
    const onHeroPig = () => {
      triggerSquishAnim(heroStage);
      state.quoteIdx = (state.quoteIdx + 1) % window.BURI_QUOTES.length;
      heroBubble.textContent = window.BURI_QUOTES[state.quoteIdx];
      incrementSquishCounter();
    };
    heroStage.addEventListener("click", onHeroPig);
    heroStage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onHeroPig(); }
    });

    // Hero combo quick button
    document.getElementById("hero-combo-btn").addEventListener("click", () => {
      openDetailModal("combo-4-buri");
    });

    // Mascot corner squish
    const mascotBox = document.getElementById("mascot-squish-box");
    const squishBtn = document.getElementById("squish-demo-btn");
    const onMascotSquish = () => {
      triggerSquishAnim(mascotBox);
      incrementSquishCounter();
    };
    mascotBox.addEventListener("click", onMascotSquish);
    mascotBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onMascotSquish(); }
    });
    squishBtn.addEventListener("click", onMascotSquish);

    // Search & Sort
    document.getElementById("search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderProducts();
    });
    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderProducts();
    });

    // Cart & Modal open/close
    document.getElementById("cart-open-btn").addEventListener("click", () => openOverlay(cartDrawer));
    document.getElementById("cart-close-btn").addEventListener("click", closeAllOverlays);
    document.getElementById("detail-close-btn").addEventListener("click", closeAllOverlays);
    document.getElementById("checkout-close-btn").addEventListener("click", closeAllOverlays);
    document.getElementById("orders-close-btn").addEventListener("click", closeAllOverlays);
    document.getElementById("orders-btn").addEventListener("click", openOrdersModal);
    document.getElementById("checkout-open-btn").addEventListener("click", openCheckoutModal);
    backdrop.addEventListener("click", closeAllOverlays);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
    });

    // Promo apply
    document.getElementById("promo-apply-btn").addEventListener("click", () => {
      const val = document.getElementById("promo-input").value.trim().toUpperCase();
      state.promoCode = val;
      saveJSON(STORAGE_KEYS.promo, val);
      updateCartUI(false);
    });
    document.getElementById("promo-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("promo-apply-btn").click();
      }
    });
  }

  /* -------------------- Init -------------------- */
  document.getElementById("squish-count").textContent = String(state.squishCount);
  renderFilters();
  renderProducts();
  renderReviews();
  renderFaqs();
  renderFooterContact();
  updateCartUI(false);
  wireEvents();
})();
