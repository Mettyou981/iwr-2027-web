/**
 * Configuration for forms & organizer links.
 * 1) Replace `organizerEmail` with your official KSTO KORAB / IWR 2027 email.
 * 2) Optional: paste a free Web3Forms access key (https://web3forms.com/)
 *    to send form submissions directly without opening the user's email app.
 * 3) Replace `facebookUrl` with your official Facebook page URL.
 */
const SITE_CONFIG = {
  organizerEmail: "iwr2027.kn@student.pg.edu.pl",
  web3formsAccessKey: "5af31cd8-dea9-4992-b799-3252e4db40c4",
  facebookUrl: "https://www.facebook.com/events/2099834284732437/",
  instagramUrl: "https://www.instagram.com/iwr_2027/"
};

function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get("lang");
  if (queryLang === "en" || queryLang === "pl") return queryLang;
  const saved = localStorage.getItem("iwr_lang");
  if (saved === "en" || saved === "pl") return saved;
  return "en";
}

function applyLanguage(lang) {
  const dict = (window.IWR_TRANSLATIONS && window.IWR_TRANSLATIONS[lang]) || {};
  document.documentElement.lang = lang;
  localStorage.setItem("iwr_lang", lang);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key && dict[key] !== undefined) {
      el.setAttribute("placeholder", dict[key]);
    }
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
}

function setupHeaderNavigation() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  const normalized = path.endsWith(".html") ? path : `${path}.html`;

  document.querySelectorAll(".main-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    const isHome = (path === "" || path === "index.html" || path === "/") && href === "index.html";
    if (isHome || href === path || href === normalized) {
      link.classList.add("active");
    }
  });

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  document.querySelectorAll("[data-social-fb]").forEach((el) => {
    el.setAttribute("href", SITE_CONFIG.facebookUrl);
    if (SITE_CONFIG.facebookUrl !== "#") {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });

  document.querySelectorAll("[data-social-ig]").forEach((el) => {
    el.setAttribute("href", SITE_CONFIG.instagramUrl);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  document.querySelectorAll("[data-org-email]").forEach((el) => {
    el.setAttribute("href", `mailto:${SITE_CONFIG.organizerEmail}`);
    el.textContent = SITE_CONFIG.organizerEmail;
  });
}

function setupGallery() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  if (!items.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const category = btn.dataset.filter;
      items.forEach((item) => {
        const match = category === "all" || item.dataset.category === category;
        item.classList.toggle("hidden", !match);
      });
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  if (!lightbox || !lbImg || !lbCaption) return;

  let currentIndex = 0;

  const visibleItems = () => items.filter((item) => !item.classList.contains("hidden"));

  function openLightbox(index) {
    const list = visibleItems();
    if (!list.length) return;
    currentIndex = (index + list.length) % list.length;
    const item = list[currentIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector(".gallery-caption");
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    lbCaption.textContent = cap ? cap.textContent : "";
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
  }

  items.forEach((item) => {
    item.addEventListener("click", () => {
      const idx = visibleItems().indexOf(item);
      openLightbox(idx);
    });
  });

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => openLightbox(currentIndex - 1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => openLightbox(currentIndex + 1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
  });
}

function setupForms() {
  document.querySelectorAll("form[data-iwr-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const statusEl = form.querySelector(".form-status");
      const lang = document.documentElement.lang === "pl" ? "pl" : "en";
      const dict = window.IWR_TRANSLATIONS[lang] || {};
      const formData = new FormData(form);
      const subject = form.dataset.subject || "IWR 2027 Website Submission";

      if (SITE_CONFIG.web3formsAccessKey) {
        formData.append("access_key", SITE_CONFIG.web3formsAccessKey);
        formData.append("subject", subject);
        try {
          const res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: formData
          });
          const data = await res.json();
          if (data.success) {
            statusEl.className = "form-status show success";
            statusEl.textContent = dict.form_sent_api || "Sent!";
            form.reset();
            if (typeof window.resetWaterbikes === "function" && form.querySelector("#waterbikes-container")) {
              window.resetWaterbikes();
            }
            return;
          }
          throw new Error("API error");
        } catch {
          statusEl.className = "form-status show error";
          statusEl.textContent = dict.form_error || "Error sending form.";
          return;
        }
      }

      const lines = [];
      for (const [key, val] of formData.entries()) {
        if (String(val).trim()) {
          lines.push(`${key}: ${val}`);
        }
      }
      const mailtoUrl = `mailto:${encodeURIComponent(SITE_CONFIG.organizerEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;

      statusEl.className = "form-status show info";
      statusEl.textContent = dict.form_sent_draft || "Email draft prepared.";
      window.location.href = mailtoUrl;
    });
  });
}

function renderSharedLayout() {
  const headerMount = document.getElementById("site-header");
  if (headerMount) {
    headerMount.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="index.html">
          <img src="assets/img/logo-iwr.png" alt="IWR 2027 Logo" />
          <span class="brand-text">
            <span class="brand-title" data-i18n="site_title_short">46th IWR – Węgorzewo 2027</span>
            <span class="brand-tagline" data-i18n="tagline">Fueled by legs – powered by passion</span>
          </span>
        </a>
        <div class="nav-wrap">
          <nav class="main-nav" aria-label="Main navigation">
            <a href="index.html" data-i18n="nav_home">Home</a>
            <a href="about.html" data-i18n="nav_about">About</a>
            <a href="schedule.html" data-i18n="nav_schedule">Schedule</a>
            <a href="rules.html" data-i18n="nav_rules">Rules</a>
            <a href="teams.html" data-i18n="nav_teams">Teams</a>
            <a href="gallery.html" data-i18n="nav_gallery">Gallery</a>
            <a href="contact.html" data-i18n="nav_contact">Contact</a>
          </nav>
          <div class="lang-switch" role="group" aria-label="Language switch">
            <button type="button" class="lang-btn" data-lang="en">EN</button>
            <button type="button" class="lang-btn" data-lang="pl">PL</button>
          </div>
          <button type="button" class="menu-toggle" aria-label="Menu" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  const footerMount = document.getElementById("site-footer");
  if (footerMount) {
    footerMount.innerHTML = `
      <div class="container">
        <a href="index.html" aria-label="46th IWR Home">
          <img class="footer-logo" src="assets/img/logo-iwr.png" alt="46th IWR – Węgorzewo 2027" />
        </a>
        <nav class="footer-links" aria-label="Footer navigation">
          <a href="index.html" data-i18n="nav_home">Home</a>
          <a href="about.html" data-i18n="nav_about">About</a>
          <a href="schedule.html" data-i18n="nav_schedule">Schedule</a>
          <a href="rules.html" data-i18n="nav_rules">Rules</a>
          <a href="teams.html" data-i18n="nav_teams">Teams</a>
          <a href="gallery.html" data-i18n="nav_gallery">Gallery</a>
          <a href="contact.html" data-i18n="nav_contact">Contact</a>
        </nav>
        <div class="social-row">
          <a class="social-icon instagram" data-social-ig href="https://www.instagram.com/iwr_2027/" aria-label="Instagram">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
          </a>
          <a class="social-icon" data-social-fb href="#" aria-label="Facebook">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z"/>
            </svg>
          </a>
        </div>
        <p class="footer-meta" data-i18n="footer_copy">© 2026–2027 46th International Waterbike Regatta – Węgorzewo 2027 • Hosted by KSTO KORAB (Gdańsk University of Technology)</p>
      </div>
    `;
  }
}

function setupWaterbikeRegistration() {
  const container = document.getElementById("waterbikes-container");
  const countInput = document.getElementById("waterbike-count");
  const addBtn = document.getElementById("add-waterbike-btn");
  if (!container || !countInput) return;

  const MAX_BOATS = 10;

  function snapshotCards() {
    return Array.from(container.querySelectorAll(".waterbike-card")).map((card) => ({
      bikeName: card.querySelector("[data-wb-field='bikeName']")?.value || "",
      capName: card.querySelector("[data-wb-field='capName']")?.value || "",
      capSurname: card.querySelector("[data-wb-field='capSurname']")?.value || "",
      hullSpec: card.querySelector("[data-wb-field='hullSpec']")?.value || "Displacement / Monohull",
      hullDetails: card.querySelector("[data-wb-field='hullDetails']")?.value || ""
    }));
  }

  function createCardMarkup(index, data, showRemove) {
    const num = index + 1;
    const card = document.createElement("div");
    card.className = "waterbike-card";
    card.innerHTML = `
      <div class="waterbike-header">
        <h4 class="waterbike-title">
          <span data-i18n="f_waterbike_label">Waterbike</span> #${num}
        </h4>
        ${showRemove ? `<button type="button" class="btn-danger-ghost btn-sm" data-remove-wb="${index}" data-i18n="f_remove_waterbike">Remove</button>` : ""}
      </div>
      <div class="form-grid">
        <div class="form-field full">
          <label for="wb_${num}_name" data-i18n="f_bike_name">Bike Name</label>
          <input id="wb_${num}_name" name="Waterbike ${num} - Bike Name" data-wb-field="bikeName" type="text" required />
        </div>
        <div class="form-field">
          <label for="wb_${num}_cap_name" data-i18n="f_bike_captain_name">Bike Captain's Name</label>
          <input id="wb_${num}_cap_name" name="Waterbike ${num} - Captain Name" data-wb-field="capName" type="text" required />
        </div>
        <div class="form-field">
          <label for="wb_${num}_cap_surname" data-i18n="f_bike_captain_surname">Bike Captain's Surname</label>
          <input id="wb_${num}_cap_surname" name="Waterbike ${num} - Captain Surname" data-wb-field="capSurname" type="text" required />
        </div>
        <div class="form-field full">
          <label for="wb_${num}_hull" data-i18n="f_boat_type">Hull Specification</label>
          <select id="wb_${num}_hull" name="Waterbike ${num} - Hull Specification" data-wb-field="hullSpec" required>
            <option value="Displacement / Monohull" data-i18n="f_boat_opt_1">Displacement / Monohull</option>
            <option value="Catamaran / Multihull" data-i18n="f_boat_opt_2">Catamaran / Multihull</option>
            <option value="Trimaran" data-i18n="f_boat_opt_trimaran">Trimaran</option>
            <option value="Hydrofoil" data-i18n="f_boat_opt_3">Hydrofoil</option>
            <option value="Still in design phase / Other" data-i18n="f_boat_opt_4">Still in design phase / Other</option>
          </select>
        </div>
        <div class="form-field full">
          <label for="wb_${num}_hull_details" data-i18n="f_hull_notes">Hull Details (optional)</label>
          <input id="wb_${num}_hull_details" name="Waterbike ${num} - Hull Details" data-wb-field="hullDetails" type="text" data-i18n-placeholder="f_hull_notes_ph" placeholder="e.g. carbon hull, pedal-propeller, length / width..." />
        </div>
      </div>
    `;

    card.querySelector("[data-wb-field='bikeName']").value = data.bikeName || "";
    card.querySelector("[data-wb-field='capName']").value = data.capName || "";
    card.querySelector("[data-wb-field='capSurname']").value = data.capSurname || "";
    card.querySelector("[data-wb-field='hullSpec']").value = data.hullSpec || "Displacement / Monohull";
    card.querySelector("[data-wb-field='hullDetails']").value = data.hullDetails || "";
    return card;
  }

  function renderWaterbikes(list) {
    const items = list.slice(0, MAX_BOATS);
    if (items.length === 0) items.push({});
    container.innerHTML = "";
    items.forEach((item, idx) => {
      container.appendChild(createCardMarkup(idx, item, items.length > 1));
    });
    countInput.value = String(items.length);
    if (addBtn) {
      addBtn.disabled = items.length >= MAX_BOATS;
    }
    applyLanguage(document.documentElement.lang === "pl" ? "pl" : "en");
  }

  countInput.addEventListener("change", () => {
    const target = Math.max(1, Math.min(MAX_BOATS, parseInt(countInput.value, 10) || 1));
    const current = snapshotCards();
    while (current.length < target) current.push({});
    renderWaterbikes(current.slice(0, target));
  });

  addBtn?.addEventListener("click", () => {
    const current = snapshotCards();
    if (current.length < MAX_BOATS) {
      current.push({});
      renderWaterbikes(current);
    }
  });

  container.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove-wb]");
    if (!btn) return;
    const idx = parseInt(btn.getAttribute("data-remove-wb"), 10);
    const current = snapshotCards();
    if (current.length > 1) {
      current.splice(idx, 1);
      renderWaterbikes(current);
    }
  });

  window.resetWaterbikes = () => renderWaterbikes([{}]);
  renderWaterbikes([{}]);
}

document.addEventListener("DOMContentLoaded", () => {
  renderSharedLayout();
  setupHeaderNavigation();
  setupWaterbikeRegistration();
  applyLanguage(getInitialLang());
  setupGallery();
  setupForms();
});
