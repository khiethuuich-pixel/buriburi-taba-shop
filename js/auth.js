/**
 * ==========================================================================
 * BURI BURI TABA — Đăng ký Email & Tạo Nhân Vật Nhí (Cu Shin & Maruko)
 * Lưu trữ cục bộ trong trình duyệt (localStorage) cho GitHub Pages.
 * ==========================================================================
 */

(function () {
  "use strict";

  const ACCOUNTS_KEY = "buriburi_accounts_v1";
  const SESSION_KEY = "buriburi_active_user_v1";

  let onUserReadyCb = null;
  let currentTab = "register"; // "register" | "login" | "edit"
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
    return loadJSON(SESSION_KEY, null);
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
    if (!user) {
      chip.innerHTML = `
        <span class="chip-avatar">${window.renderCharacterSVG("shin")}</span>
        <span class="chip-text">
          <strong>Tạo nhân vật</strong>
          <span>Đăng ký bằng email</span>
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

  function renderAuthModalContent() {
    const body = document.getElementById("auth-modal-body");
    const active = getActiveUser();

    if (currentTab === "edit" && active) {
      selectedCharId = active.characterId;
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
    } else if (currentTab === "login") {
      body.innerHTML = `
        <div class="auth-header">
          <h2>Chào mừng bạn quay lại!</h2>
          <p>Đăng nhập bằng email đã tạo trên trình duyệt này.</p>
        </div>
        <div class="auth-mode-tabs">
          <button type="button" class="mode-tab" data-mode="register">Đăng ký &amp; Tạo nhân vật</button>
          <button type="button" class="mode-tab is-active" data-mode="login">Đăng nhập</button>
        </div>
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
      const ch = window.findCharacter(selectedCharId);
      body.innerHTML = `
        <div class="auth-header">
          <h2>Đăng ký &amp; Tạo nhân vật nhí</h2>
          <p>Chọn 1 bé trong <strong>Cu Shin</strong> hoặc <strong>Maruko</strong> để hóa thân dạo quán Buri Buri Taba!</p>
        </div>
        <div class="auth-mode-tabs">
          <button type="button" class="mode-tab is-active" data-mode="register">Đăng ký &amp; Tạo nhân vật</button>
          <button type="button" class="mode-tab" data-mode="login">Đăng nhập</button>
        </div>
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

    if (currentTab === "edit") {
      const active = getActiveUser();
      if (!active) return;
      const nick = document.getElementById("auth-nickname").value.trim() || window.findCharacter(selectedCharId).name;
      const idx = accounts.findIndex((a) => a.email === active.email);
      if (idx >= 0) {
        accounts[idx].nickname = nick;
        accounts[idx].characterId = selectedCharId;
        saveJSON(ACCOUNTS_KEY, accounts);
      }
      const updated = { ...active, nickname: nick, characterId: selectedCharId };
      setActiveUser(updated);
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

    if (currentTab === "login") {
      const found = accounts.find((a) => a.email === email);
      if (!found || found.passHash !== passHash) {
        errEl.textContent = "Email hoặc mật khẩu chưa đúng (hoặc chưa đăng ký trên máy này).";
        return;
      }
      setActiveUser({ email: found.email, nickname: found.nickname, characterId: found.characterId });
      closeAuthModal();
      return;
    }

    // Register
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
      createdAt: new Date().toISOString()
    };
    accounts.push(record);
    saveJSON(ACCOUNTS_KEY, accounts);
    setActiveUser({ email, nickname, characterId: selectedCharId });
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
    getActiveUser,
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
