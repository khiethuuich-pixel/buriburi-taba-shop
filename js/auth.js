/**
 * ==========================================================================
 * BURI TABADI — Đăng ký Email, Nhân Vật Nhí (Cu Shin & Maruko) & Khóa Chủ Tiệm
 * Lưu trữ cục bộ trong trình duyệt (localStorage) cho GitHub Pages.
 * Nhân vật Heo Buri ("buri_owner") được khóa độc quyền cho duy nhất tài khoản
 * Chủ tiệm — khách và các tài khoản khác chỉ chọn trong 16 bé.
 * ==========================================================================
 */

(function () {
  "use strict";

  const ACCOUNTS_KEY = "buriburi_accounts_v1";
  const SESSION_KEY = "buriburi_active_user_v1";
  const OWNER_KEY = "buriburi_owner_v1";
  const OWNER_CHAR_ID = "buri_owner";

  let onUserReadyCb = null;
  let currentTab = "register"; // "register" | "login" | "owner" | "edit"
  let selectedGroup = "all";
  let selectedCharId = "shin";

  function loadJSON(k, fb) {
    try {
      const r = localStorage.getItem(k);
      return r ? JSON.parse(r) : fb;
    } catch {
      return fb;
    }
  }

  function saveJSON(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      // ignore quota error
    }
  }

  function getOwnerAccount() {
    return loadJSON(OWNER_KEY, null);
  }

  function isOwnerUser(user) {
    return !!(user && (user.role === "owner" || user.characterId === OWNER_CHAR_ID));
  }

  function maskEmail(email) {
    const parts = String(email || "").split("@");
    if (parts.length !== 2) return "***";
    const name = parts[0];
    return (name.length <= 2 ? name[0] + "*" : name.slice(0, 2) + "***") + "@" + parts[1];
  }

  async function hashPassword(str) {
    const data = new TextEncoder().encode("buriburi:" + str);
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // simple fallback if insecure context
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return "fb_" + Math.abs(h).toString(16);
  }

  function getActiveUser() {
    const user = loadJSON(SESSION_KEY, null);
    if (!user) return null;
    // Enforce lock: if session claims buri_owner but doesn't match the stored owner email, strip it
    if (user.characterId === OWNER_CHAR_ID || user.role === "owner") {
      const owner = getOwnerAccount();
      if (!owner || user.email !== owner.email) {
        return { ...user, characterId: "shin", role: "customer" };
      }
    }
    return user;
  }

  function setActiveUser(user) {
    if (user) saveJSON(SESSION_KEY, user);
    else localStorage.removeItem(SESSION_KEY);
    updateProfileChip(user);
    if (typeof onUserReadyCb === "function") onUserReadyCb(user);
  }

  function updateProfileChip(user) {
    const chip = document.getElementById("player-chip");
    if (!chip) return;
    chip.classList.toggle("is-owner", isOwnerUser(user));
    if (!user) {
      chip.innerHTML = `
        <span class="chip-avatar">${window.renderCharacterSVG("shin")}</span>
        <span class="chip-text">
          <strong>Tạo nhân vật</strong>
          <span>Đăng ký / Chủ tiệm</span>
        </span>
      `;
      return;
    }
    if (isOwnerUser(user)) {
      chip.innerHTML = `
        <span class="chip-avatar">${window.renderCharacterSVG(OWNER_CHAR_ID)}</span>
        <span class="chip-text">
          <strong>👑 ${escapeHTML(user.nickname)}</strong>
          <span>Chủ tiệm Buri · Điều khiển tự do</span>
        </span>
      `;
      return;
    }
    const ch = window.findCharacter(user.characterId);
    chip.innerHTML = `
      <span class="chip-avatar">${window.renderCharacterSVG(ch.id)}</span>
      <span class="chip-text">
        <strong>${escapeHTML(user.nickname)}</strong>
        <span>${escapeHTML(ch.name)} &middot; Đổi nhân vật</span>
      </span>
    `;
  }

  function escapeHTML(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderCharGrid() {
    const grid = document.getElementById("char-grid");
    if (!grid) return;
    if (selectedCharId === OWNER_CHAR_ID) selectedCharId = "shin";
    const list = selectedGroup === "all"
      ? window.KID_CHARACTERS
      : window.KID_CHARACTERS.filter((c) => c.group === selectedGroup);

    grid.innerHTML = list.map((c) => `
      <button
        type="button"
        class="char-card${selectedCharId === c.id ? " is-selected" : ""}"
        data-char-id="${c.id}"
        aria-pressed="${selectedCharId === c.id}"
      >
        <div class="char-thumb">${window.renderCharacterSVG(c.id)}</div>
        <div class="char-name">${escapeHTML(c.name)}</div>
        <div class="char-group">${escapeHTML(c.groupLabel)}</div>
      </button>
    `).join("");

    grid.querySelectorAll(".char-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCharId = btn.dataset.charId;
        const ch = window.findCharacter(selectedCharId);
        const nickInput = document.getElementById("auth-nickname");
        if (nickInput && !nickInput.dataset.touched) {
          nickInput.value = ch.name;
        }
        renderCharGrid();
        updateSelectedPreview();
      });
    });
  }

  function updateSelectedPreview() {
    const box = document.getElementById("char-selected-preview");
    if (!box) return;
    const ch = window.findCharacter(selectedCharId);
    box.innerHTML = `
      <div class="preview-avatar">${window.renderCharacterSVG(ch.id)}</div>
      <div>
        <strong>${escapeHTML(ch.fullName)}</strong>
        <span class="preview-badge">${ch.group === "shin" ? "Hội Cu Shin" : "Lớp Maruko"}</span>
        <p>“${escapeHTML(ch.quote)}”</p>
      </div>
    `;
  }

  function renderModeTabs(activeTab) {
    return `
      <div class="auth-mode-tabs">
        <button type="button" class="mode-tab${activeTab === "register" ? " is-active" : ""}" data-mode="register">Đăng ký &amp; Tạo nhân vật</button>
        <button type="button" class="mode-tab${activeTab === "login" ? " is-active" : ""}" data-mode="login">Đăng nhập</button>
        <button type="button" class="mode-tab mode-tab-owner${activeTab === "owner" ? " is-active" : ""}" data-mode="owner">👑 Chủ tiệm (Buri)</button>
      </div>
    `;
  }

  function renderOwnerLockNotice() {
    return `
      <div class="owner-lock-banner">
        <img src="assets/img/owner_buriburi.jpg" alt="Heo Buri chủ tiệm" />
        <span><strong>🔒 Heo Buri (Độc quyền Chủ tiệm):</strong> Ngoài chủ tiệm ra, không ai khác có thể chọn nhân vật này.</span>
      </div>
    `;
  }

  function renderAuthModalContent() {
    const body = document.getElementById("auth-modal-body");
    const active = getActiveUser();
    const owner = getOwnerAccount();

    if (currentTab === "edit" && active && isOwnerUser(active)) {
      body.innerHTML = `
        <div class="auth-header">
          <h2>👑 Hồ sơ Chủ tiệm (Heo Buri)</h2>
          <p>Đang đăng nhập: <strong>${escapeHTML(active.email)}</strong></p>
        </div>
        <div class="owner-hero-card">
          <div class="owner-hero-avatar">${window.renderCharacterSVG(OWNER_CHAR_ID)}</div>
          <div>
            <strong>Heo Buri — Nhân vật mặc định độc quyền</strong>
            <p>Đã khóa riêng cho tài khoản của bạn. Dùng phím <strong>W A S D / mũi tên</strong> (hoặc nút <strong>Đi dạo</strong>) để di chuyển tự do khắp cửa hàng!</p>
          </div>
        </div>
        <form id="auth-form" class="auth-form">
          <div class="field">
            <label for="auth-nickname">Tên hiển thị trên đầu Heo Buri</label>
            <input id="auth-nickname" type="text" required maxlength="20" value="${escapeHTML(active.nickname)}" data-touched="1" />
          </div>
          <div id="auth-err" class="auth-err" aria-live="polite"></div>
          <div class="auth-actions">
            <button type="button" id="auth-logout-btn" class="btn btn-secondary">Đăng xuất</button>
            <button type="submit" class="btn btn-primary" style="flex:1">Lưu tên &amp; tiếp tục điều khiển</button>
          </div>
          <p class="auth-note">Khóa chủ tiệm lưu cục bộ tại trình duyệt (<code>localStorage</code>) do web chạy tĩnh trên GitHub Pages.</p>
        </form>
      `;
    } else if (currentTab === "edit" && active) {
      selectedCharId = active.characterId === OWNER_CHAR_ID ? "shin" : active.characterId;
      body.innerHTML = `
        <div class="auth-header">
          <h2>Đổi nhân vật &amp; Hồ sơ</h2>
          <p>Đang đăng nhập: <strong>${escapeHTML(active.email)}</strong></p>
        </div>
        <form id="auth-form" class="auth-form">
          <div class="auth-row">
            <div class="field" style="flex:1">
              <label for="auth-nickname">Tên hiển thị trên đầu nhân vật</label>
              <input id="auth-nickname" type="text" required maxlength="20" value="${escapeHTML(active.nickname)}" data-touched="1" />
            </div>
          </div>
          ${renderOwnerLockNotice()}
          <div class="char-section-head">
            <span class="scent-label" style="margin:0">Chọn nhân vật nhí (chỉ học sinh/bé)</span>
            <div class="char-tabs">
              ${renderGroupTabs()}
            </div>
          </div>
          <div id="char-selected-preview" class="char-preview"></div>
          <div id="char-grid" class="char-grid"></div>
          <div id="auth-err" class="auth-err" aria-live="polite"></div>
          <div class="auth-actions">
            <button type="button" id="auth-logout-btn" class="btn btn-secondary">Đăng xuất</button>
            <button type="submit" class="btn btn-primary" style="flex:1">Lưu nhân vật &amp; vào quán</button>
          </div>
        </form>
      `;
    } else if (currentTab === "owner") {
      if (!owner) {
        body.innerHTML = `
          <div class="auth-header">
            <h2>👑 Thiết lập Chủ tiệm (Heo Buri)</h2>
            <p>Đăng ký email &amp; mật khẩu chủ tiệm ngay trên trình duyệt để khóa độc quyền nhân vật <strong>Heo Buri</strong>.</p>
          </div>
          ${renderModeTabs("owner")}
          <div class="owner-hero-card">
            <div class="owner-hero-avatar">${window.renderCharacterSVG(OWNER_CHAR_ID)}</div>
            <div>
              <strong>Chủ tiệm Heo Buri (Mặc định của bạn)</strong>
              <p>Sau khi khóa, bạn có thể điều khiển Heo Buri đi tự do trong cửa hàng bằng <strong>W A S D / mũi tên</strong>. Tài khoản khác sẽ không thể chọn Heo Buri.</p>
            </div>
          </div>
          <form id="auth-form" class="auth-form">
            <div class="auth-grid-3">
              <div class="field">
                <label for="auth-email">Email chủ tiệm *</label>
                <input id="auth-email" type="email" required placeholder="chutiem@gmail.com" />
              </div>
              <div class="field">
                <label for="auth-pass">Mật khẩu chủ tiệm *</label>
                <input id="auth-pass" type="password" required minlength="6" placeholder="Ít nhất 6 ký tự" />
              </div>
              <div class="field">
                <label for="auth-nickname">Tên hiển thị</label>
                <input id="auth-nickname" type="text" required maxlength="20" value="Chủ tiệm Buri" data-touched="1" />
              </div>
            </div>
            <div id="auth-err" class="auth-err" aria-live="polite"></div>
            <div class="auth-actions">
              <button type="button" id="auth-skip-btn" class="btn btn-secondary">Xem nhanh</button>
              <button type="submit" class="btn btn-yellow" style="flex:1">👑 Khóa &amp; vào vai Heo Buri</button>
            </div>
            <p class="auth-note">Web chạy tĩnh trên GitHub Pages nên khóa chủ tiệm được lưu cục bộ trong <code>localStorage</code> trình duyệt này. Muốn khóa toàn cầu trên mọi thiết bị, cần kết nối backend (như Firebase Auth).</p>
          </form>
        `;
      } else {
        body.innerHTML = `
          <div class="auth-header">
            <h2>👑 Đăng nhập Chủ tiệm (Heo Buri)</h2>
            <p>Nhân vật Heo Buri đã được khóa riêng cho <strong>${escapeHTML(maskEmail(owner.email))}</strong>.</p>
          </div>
          ${renderModeTabs("owner")}
          <div class="owner-hero-card">
            <div class="owner-hero-avatar">${window.renderCharacterSVG(OWNER_CHAR_ID)}</div>
            <div>
              <strong>🔒 Chỉ chủ tiệm mới điều khiển được Heo Buri</strong>
              <p>Nhập đúng email và mật khẩu chủ tiệm để vào tiệm và điều khiển Heo Buri đi lại tự do.</p>
            </div>
          </div>
          <form id="auth-form" class="auth-form">
            <div class="field">
              <label for="auth-email">Email chủ tiệm *</label>
              <input id="auth-email" type="email" required placeholder="${escapeHTML(maskEmail(owner.email))}" />
            </div>
            <div class="field">
              <label for="auth-pass">Mật khẩu chủ tiệm *</label>
              <input id="auth-pass" type="password" required minlength="6" placeholder="Nhập mật khẩu chủ tiệm" />
            </div>
            <div id="auth-err" class="auth-err" aria-live="polite"></div>
            <div class="auth-actions">
              <button type="button" id="auth-skip-btn" class="btn btn-secondary">Xem nhanh</button>
              <button type="submit" class="btn btn-yellow" style="flex:1">👑 Đăng nhập Heo Buri</button>
            </div>
            <p class="auth-note">Khóa chủ tiệm lưu cục bộ tại trình duyệt (<code>localStorage</code>).</p>
          </form>
        `;
      }
    } else if (currentTab === "login") {
      body.innerHTML = `
        <div class="auth-header">
          <h2>Chào mừng bạn quay lại!</h2>
          <p>Đăng nhập bằng email đã tạo trên trình duyệt này.</p>
        </div>
        ${renderModeTabs("login")}
        <form id="auth-form" class="auth-form">
          <div class="field">
            <label for="auth-email">Email *</label>
            <input id="auth-email" type="email" required placeholder="vd: cushin@gmail.com" />
          </div>
          <div class="field">
            <label for="auth-pass">Mật khẩu *</label>
            <input id="auth-pass" type="password" required minlength="6" placeholder="Ít nhất 6 ký tự" />
          </div>
          <div id="auth-err" class="auth-err" aria-live="polite"></div>
          <div class="auth-actions">
            <button type="button" id="auth-skip-btn" class="btn btn-secondary">Xem nhanh</button>
            <button type="submit" class="btn btn-primary" style="flex:1">Đăng nhập vào quán 3D</button>
          </div>
          <p class="auth-note">Tài khoản lưu cục bộ tại trình duyệt (<code>localStorage</code>) — không gửi dữ liệu ra máy chủ ngoài.</p>
        </form>
      `;
    } else {
      if (selectedCharId === OWNER_CHAR_ID) selectedCharId = "shin";
      const ch = window.findCharacter(selectedCharId);
      body.innerHTML = `
        <div class="auth-header">
          <h2>Đăng ký &amp; Tạo nhân vật nhí</h2>
          <p>Chọn 1 bé trong <strong>Cu Shin</strong> hoặc <strong>Maruko</strong> để hóa thân dạo quán Buri Tabadi!</p>
        </div>
        ${renderModeTabs("register")}
        <form id="auth-form" class="auth-form">
          <div class="auth-grid-3">
            <div class="field">
              <label for="auth-email">Email đăng ký *</label>
              <input id="auth-email" type="email" required placeholder="be@gmail.com" />
            </div>
            <div class="field">
              <label for="auth-pass">Mật khẩu *</label>
              <input id="auth-pass" type="password" required minlength="6" placeholder="Tối thiểu 6 ký tự" />
            </div>
            <div class="field">
              <label for="auth-nickname">Tên nhân vật *</label>
              <input id="auth-nickname" type="text" required maxlength="20" value="${escapeHTML(ch.name)}" placeholder="VD: Bé Shin" />
            </div>
          </div>

          ${renderOwnerLockNotice()}
          <div class="char-section-head">
            <span class="scent-label" style="margin:0">Chọn nguyên mẫu nhân vật nhí (16 bé)</span>
            <div class="char-tabs">
              ${renderGroupTabs()}
            </div>
          </div>

          <div id="char-selected-preview" class="char-preview"></div>
          <div id="char-grid" class="char-grid"></div>
          <div id="auth-err" class="auth-err" aria-live="polite"></div>

          <div class="auth-actions">
            <button type="button" id="auth-skip-btn" class="btn btn-secondary">Xem nhanh</button>
            <button type="submit" class="btn btn-primary" style="flex:1">Tạo nhân vật &amp; vào quán 3D</button>
          </div>
          <p class="auth-note">Web chạy tĩnh trên GitHub Pages nên tài khoản email được lưu cục bộ trên trình duyệt của bạn.</p>
        </form>
      `;
    }

    // Wire mode tabs
    body.querySelectorAll(".mode-tab").forEach((b) => {
      b.addEventListener("click", () => {
        currentTab = b.dataset.mode;
        renderAuthModalContent();
      });
    });

    // Wire character group filter tabs
    body.querySelectorAll(".char-tab").forEach((b) => {
      b.addEventListener("click", () => {
        selectedGroup = b.dataset.group;
        body.querySelectorAll(".char-tab").forEach((x) => x.classList.toggle("is-active", x === b));
        renderCharGrid();
      });
    });

    const nickEl = document.getElementById("auth-nickname");
    if (nickEl) {
      nickEl.addEventListener("input", () => {
        nickEl.dataset.touched = "1";
      });
    }

    renderCharGrid();
    updateSelectedPreview();

    // Skip button
    const skipBtn = document.getElementById("auth-skip-btn");
    if (skipBtn) skipBtn.addEventListener("click", closeAuthModal);

    // Logout button
    const logoutBtn = document.getElementById("auth-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        selectedCharId = "shin";
        setActiveUser(null);
        currentTab = "login";
        renderAuthModalContent();
      });
    }

    // Submit form
    document.getElementById("auth-form").addEventListener("submit", handleFormSubmit);
  }

  function renderGroupTabs() {
    const items = [
      { id: "all", label: "Tất cả (16)" },
      { id: "shin", label: "Cu Shin (7)" },
      { id: "maruko", label: "Maruko (9)" }
    ];
    return items.map((it) => `
      <button type="button" class="char-tab${selectedGroup === it.id ? " is-active" : ""}" data-group="${it.id}">${it.label}</button>
    `).join("");
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const errEl = document.getElementById("auth-err");
    errEl.textContent = "";
    const accounts = loadJSON(ACCOUNTS_KEY, []);
    const owner = getOwnerAccount();

    if (currentTab === "edit") {
      const active = getActiveUser();
      if (!active) return;

      if (isOwnerUser(active)) {
        const nick = document.getElementById("auth-nickname").value.trim() || "Chủ tiệm Buri";
        if (owner && owner.email === active.email) {
          owner.nickname = nick;
          saveJSON(OWNER_KEY, owner);
        }
        const idx = accounts.findIndex((a) => a.email === active.email);
        if (idx >= 0) {
          accounts[idx].nickname = nick;
          accounts[idx].characterId = OWNER_CHAR_ID;
          accounts[idx].role = "owner";
          saveJSON(ACCOUNTS_KEY, accounts);
        }
        setActiveUser({ email: active.email, nickname: nick, characterId: OWNER_CHAR_ID, role: "owner" });
        closeAuthModal();
        return;
      }

      if (selectedCharId === OWNER_CHAR_ID) {
        errEl.textContent = "Heo Buri là nhân vật độc quyền của Chủ tiệm, không ai khác được chọn nhé!";
        return;
      }

      const nick = document.getElementById("auth-nickname").value.trim() || window.findCharacter(selectedCharId).name;
      const idx = accounts.findIndex((a) => a.email === active.email);
      if (idx >= 0) {
        accounts[idx].nickname = nick;
        accounts[idx].characterId = selectedCharId;
        accounts[idx].role = "customer";
        saveJSON(ACCOUNTS_KEY, accounts);
      }
      setActiveUser({ email: active.email, nickname: nick, characterId: selectedCharId, role: "customer" });
      closeAuthModal();
      return;
    }

    const email = document.getElementById("auth-email").value.trim().toLowerCase();
    const pass = document.getElementById("auth-pass").value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = "Vui lòng nhập đúng định dạng email (vd: be@gmail.com).";
      return;
    }
    if (pass.length < 6) {
      errEl.textContent = "Mật khẩu cần ít nhất 6 ký tự nhé.";
      return;
    }

    const passHash = await hashPassword(pass);

    if (currentTab === "owner") {
      if (!owner) {
        if (accounts.some((a) => a.email === email && a.role !== "owner")) {
          errEl.textContent = "Email này đã đăng ký làm tài khoản khách. Hãy dùng email riêng cho Chủ tiệm nhé!";
          return;
        }
        const nickname = (document.getElementById("auth-nickname").value.trim() || "Chủ tiệm Buri");
        const ownerRecord = {
          email,
          passHash,
          nickname,
          characterId: OWNER_CHAR_ID,
          role: "owner",
          claimedAt: new Date().toISOString()
        };
        saveJSON(OWNER_KEY, ownerRecord);
        const existingIdx = accounts.findIndex((a) => a.email === email);
        if (existingIdx >= 0) accounts[existingIdx] = ownerRecord;
        else accounts.push(ownerRecord);
        saveJSON(ACCOUNTS_KEY, accounts);
        setActiveUser({ email, nickname, characterId: OWNER_CHAR_ID, role: "owner" });
        closeAuthModal();
        return;
      }

      if (email !== owner.email || passHash !== owner.passHash) {
        errEl.textContent = "Chỉ đúng email và mật khẩu Chủ tiệm mới điều khiển được Heo Buri!";
        return;
      }
      setActiveUser({ email: owner.email, nickname: owner.nickname, characterId: OWNER_CHAR_ID, role: "owner" });
      closeAuthModal();
      return;
    }

    if (currentTab === "login") {
      // Allow owner to sign in via regular Login tab as well
      if (owner && owner.email === email) {
        if (passHash !== owner.passHash) {
          errEl.textContent = "Mật khẩu Chủ tiệm chưa đúng!";
          return;
        }
        setActiveUser({ email: owner.email, nickname: owner.nickname, characterId: OWNER_CHAR_ID, role: "owner" });
        closeAuthModal();
        return;
      }

      const found = accounts.find((a) => a.email === email);
      if (!found || found.passHash !== passHash) {
        errEl.textContent = "Email hoặc mật khẩu chưa đúng (hoặc chưa đăng ký trên máy này).";
        return;
      }
      const safeCharId = found.characterId === OWNER_CHAR_ID ? "shin" : found.characterId;
      setActiveUser({ email: found.email, nickname: found.nickname, characterId: safeCharId, role: "customer" });
      closeAuthModal();
      return;
    }

    // Register regular customer account (strictly cannot pick buri_owner)
    if (selectedCharId === OWNER_CHAR_ID) {
      errEl.textContent = "Heo Buri là nhân vật độc quyền của Chủ tiệm, không ai khác được chọn nhé!";
      return;
    }
    if (owner && email === owner.email) {
      errEl.textContent = "Email này thuộc Chủ tiệm — hãy chuyển sang tab Chủ tiệm (Buri) để đăng nhập!";
      return;
    }
    if (accounts.some((a) => a.email === email)) {
      errEl.textContent = "Email này đã đăng ký rồi — hãy chuyển sang tab Đăng nhập nhé!";
      return;
    }
    const nickname = (document.getElementById("auth-nickname").value.trim() || window.findCharacter(selectedCharId).name);
    const record = {
      email,
      passHash,
      nickname,
      characterId: selectedCharId,
      role: "customer",
      createdAt: new Date().toISOString()
    };
    accounts.push(record);
    saveJSON(ACCOUNTS_KEY, accounts);
    setActiveUser({ email, nickname, characterId: selectedCharId, role: "customer" });
    closeAuthModal();
  }

  function openAuthModal(mode) {
    const active = getActiveUser();
    currentTab = mode || (active ? "edit" : "register");
    renderAuthModalContent();
    document.getElementById("auth-modal").classList.add("is-open");
  }

  function closeAuthModal() {
    document.getElementById("auth-modal").classList.remove("is-open");
  }

  window.BuriAuth = {
    OWNER_CHAR_ID,
    getActiveUser,
    getOwnerAccount,
    isOwnerUser,
    openAuthModal,
    closeAuthModal,
    init(cb) {
      onUserReadyCb = cb;
      const chip = document.getElementById("player-chip");
      if (chip) chip.addEventListener("click", () => openAuthModal());
      const closeBtn = document.getElementById("auth-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", closeAuthModal);

      const user = getActiveUser();
      updateProfileChip(user);
      if (user) {
        if (typeof onUserReadyCb === "function") onUserReadyCb(user);
      } else {
        // Show character creation & email signup immediately on entry!
        setTimeout(() => openAuthModal("register"), 650);
      }
    }
  };
})();
