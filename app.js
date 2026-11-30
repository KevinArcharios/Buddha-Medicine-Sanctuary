/* ==========================================================================
   Medicine Buddha Sanctuary — Quiet Luxury & Architectural Minimalism
   - Clean, lightweight, contemplative interaction
   - Dynamic 8-Metre Lapis Lazuli Statue Fill (SVG ClipPath Shader)
   - Mobile-First Giving Flow (< 2 min) with Multi-Currency Exchange
   - Real-Time Dedication Wall Search
   - GSAP 3 & ScrollTrigger Subtle Silk-like Choreography
   ========================================================================== */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────────────────────────────────
     1. CONSTANTS & SYSTEM STATE
     ────────────────────────────────────────────────────────────────────────── */
  const MAX_PIECES = 36000;
  const BASE_USD_PER_PIECE = 28;

  // Real-time currency conversions with USD 28 base
  const CURRENCIES = {
    USD: { symbol: 'USD ', rate: 1, decimals: 0 },
    SGD: { symbol: 'S$', rate: 1.35, decimals: 0 },
    IDR: { symbol: 'Rp ', rate: 15900, decimals: 0 },
    BTN: { symbol: 'Nu. ', rate: 84, decimals: 0 },
    MYR: { symbol: 'RM ', rate: 4.46, decimals: 0 },
    EUR: { symbol: '€', rate: 0.92, decimals: 0 }
  };

  let offeredPieces = 14280;
  let selectedPieces = 1;
  let selectedCurrency = 'USD';

  // Public Dedication Registry (Newest first)
  const dedications = [
    {
      name: 'Lim Mei Ling & Family',
      location: 'Singapore',
      pieces: 12,
      date: '28 Nov 2026',
      prayer: 'For the healing of our father, Lim Boon Keng, and for peace and good health in all homes.'
    },
    {
      name: 'Putra Wijaya',
      location: 'Jakarta, Indonesia',
      pieces: 8,
      date: '27 Nov 2026',
      prayer: 'For the well-being of all sentient beings and the flourishing of Healing Valley.'
    },
    {
      name: 'Karma Choden',
      location: 'Paro, Bhutan',
      pieces: 3,
      date: '26 Nov 2026',
      prayer: 'In memory of my late grandmother, Aum Pema, with prayers for her swift rebirth.'
    },
    {
      name: 'Dr. Eleanor Tan',
      location: 'Kuala Lumpur, Malaysia',
      pieces: 108,
      date: '25 Nov 2026',
      prayer: 'For the healing of patients in our community clinic and strength for all caregivers.'
    }
  ];

  /* ──────────────────────────────────────────────────────────────────────────
     2. REACTIVE STATUE PROGRESS & EDITORIAL COUNTER
     ────────────────────────────────────────────────────────────────────────── */
  function formatCurrency(usdAmount, currencyCode) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
    const converted = Math.round(usdAmount * cfg.rate);
    return cfg.symbol + converted.toLocaleString('en-US');
  }

  function updateProgressUI() {
    const capped = Math.min(offeredPieces, MAX_PIECES);
    const pct = (capped / MAX_PIECES) * 100;

    const counterEl = document.getElementById('hero-counter');
    const pctEl = document.getElementById('hero-pct');
    const barEl = document.getElementById('hero-progressbar');
    const fillEl = document.getElementById('hero-progress-fill');
    const statueRect = document.getElementById('statue-fill-rect');
    const grandStatueRect = document.getElementById('grand-statue-fill');

    if (counterEl) {
      counterEl.textContent = `${capped.toLocaleString('en-US')} of ${MAX_PIECES.toLocaleString('en-US')} pieces offered`;
    }
    if (pctEl) {
      pctEl.textContent = `${pct.toFixed(1)}%`;
    }
    if (barEl) {
      barEl.setAttribute('aria-valuenow', String(capped));
    }
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
    }
    if (statueRect) {
      // Statue SVG view spans y=60 (head/halo) to y=358 (lotus base)
      const topY = 60;
      const bottomY = 358;
      const totalHeight = bottomY - topY;
      const fillHeight = (capped / MAX_PIECES) * totalHeight;
      const newY = bottomY - fillHeight;
      statueRect.setAttribute('y', newY.toFixed(1));
      statueRect.setAttribute('height', (fillHeight + 42).toFixed(1));
    }
    if (grandStatueRect) {
      // Grand Statue SVG view spans y=65 to y=375
      const topY = 65;
      const bottomY = 375;
      const totalHeight = bottomY - topY;
      const fillHeight = (capped / MAX_PIECES) * totalHeight;
      const newY = bottomY - fillHeight;
      grandStatueRect.setAttribute('y', newY.toFixed(1));
      grandStatueRect.setAttribute('height', (fillHeight + 45).toFixed(1));
    }
  }

  function updatePricingUI() {
    document.querySelectorAll('[data-price-for]').forEach((el) => {
      const count = Number(el.getAttribute('data-price-for'));
      el.textContent = formatCurrency(count * BASE_USD_PER_PIECE, selectedCurrency);
    });

    const summaryEl = document.getElementById('summary-text');
    if (summaryEl) {
      const pieceLabel = selectedPieces === 1 ? '1 piece' : `${selectedPieces.toLocaleString('en-US')} pieces`;
      const usdTotal = selectedPieces * BASE_USD_PER_PIECE;
      const formatted = formatCurrency(usdTotal, selectedCurrency);
      const baseNote = selectedCurrency === 'USD' ? '' : ` (USD ${usdTotal.toLocaleString('en-US')})`;
      summaryEl.textContent = `${pieceLabel} · ${formatted}${baseNote}`;
    }
  }

  /* ──────────────────────────────────────────────────────────────────────────
     3. DEDICATION WALL RENDERING & SEARCH
     ────────────────────────────────────────────────────────────────────────── */
  function renderDedications(filterText = '') {
    const grid = document.getElementById('dedication-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const query = filterText.trim().toLowerCase();
    const filtered = dedications.filter((item) => {
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.prayer.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.color = 'var(--text-light)';
      empty.textContent = 'No dedications match that search yet.';
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'dedication-card';

      const meta = document.createElement('div');
      meta.style.display = 'flex';
      meta.style.justifyContent = 'space-between';
      meta.style.fontSize = '0.84rem';
      meta.style.color = 'var(--text-light)';
      meta.style.marginBottom = '0.6rem';

      const piecesSpan = document.createElement('span');
      piecesSpan.textContent = `${item.pieces} ${item.pieces === 1 ? 'piece' : 'pieces'}`;
      const dateSpan = document.createElement('span');
      dateSpan.textContent = item.date;
      meta.append(piecesSpan, dateSpan);

      const prayer = document.createElement('p');
      prayer.className = 'dedication-card__prayer';
      prayer.textContent = `“${item.prayer}”`;

      const donor = document.createElement('div');
      donor.style.fontWeight = '600';
      donor.style.fontSize = '0.92rem';
      donor.style.color = 'var(--text-main)';
      donor.textContent = item.location ? `${item.name} · ${item.location}` : item.name;

      card.append(meta, prayer, donor);
      grid.appendChild(card);
    });
  }

  /* ──────────────────────────────────────────────────────────────────────────
     4. GSAP SILK-LIKE CONTEMPLATIVE ANIMATIONS
     ────────────────────────────────────────────────────────────────────────── */
  function initGSAPAnimations() {
    if (typeof gsap === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Grand Sanctuary Entrance Choreography
    gsap.from('.gsap-gate-item', {
      opacity: 0,
      y: 28,
      duration: 1.15,
      stagger: 0.16,
      ease: 'power3.out'
    });

    // Gentle fade-in for hero elements
    gsap.from('.gsap-fade', {
      opacity: 0,
      y: 18,
      duration: 1.0,
      stagger: 0.15,
      ease: 'power2.out'
    });

    // Subtle scroll reveals
    document.querySelectorAll('.section-header.gsap-fade').forEach((header) => {
      gsap.from(header, {
        scrollTrigger: {
          trigger: header,
          start: 'top 88%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 16,
        duration: 0.85,
        ease: 'power2.out'
      });
    });

    // Staggered architectural cards
    document.querySelectorAll('.gsap-stagger').forEach((grid) => {
      gsap.from(grid.children, {
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power2.out'
      });
    });
  }

  /* ──────────────────────────────────────────────────────────────────────────
     5. CONTROLS & EVENT BINDINGS
     ────────────────────────────────────────────────────────────────────────── */
  function initControls() {
    // Luxury Floating Navbar Reveal on Scroll
    const header = document.querySelector('.site-header');
    const sanctuaryGate = document.getElementById('sanctuary-gate');

    function checkNavbarScroll() {
      if (!header) return;
      // Reveal threshold: when user scrolls past 120px or past 15% of the sanctuary gate
      const threshold = sanctuaryGate ? Math.min(sanctuaryGate.offsetHeight * 0.35, 260) : 150;
      if (window.scrollY > threshold) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', checkNavbarScroll, { passive: true });
    checkNavbarScroll(); // Initial check

    // Mobile Navigation Drawer Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener('click', () => {
        const open = mobileDrawer.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(open));
      });
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Currency Switcher
    const currencySelect = document.getElementById('currency-select');
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        selectedCurrency = e.target.value;
        updatePricingUI();
      });
    }

    // Offering Presets
    const customWrap = document.getElementById('custom-pieces-wrap');
    const customInput = document.getElementById('custom-pieces');
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');

        const val = btn.getAttribute('data-pieces');
        if (val === 'custom') {
          customWrap.classList.remove('hidden');
          selectedPieces = Math.max(1, parseInt(customInput.value, 10) || 1);
          customInput.focus();
        } else {
          customWrap.classList.add('hidden');
          selectedPieces = parseInt(val, 10) || 1;
        }
        updatePricingUI();
      });
    });

    if (customInput) {
      customInput.addEventListener('input', () => {
        const remaining = Math.max(1, MAX_PIECES - offeredPieces);
        let val = parseInt(customInput.value, 10);
        if (isNaN(val) || val < 1) val = 1;
        if (val > remaining) val = remaining;
        selectedPieces = val;
        updatePricingUI();
      });
    }

    // Dedication Chips
    const dedicationInput = document.getElementById('dedication-input');
    document.querySelectorAll('.phrase-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const phrase = chip.getAttribute('data-phrase');
        if (dedicationInput) {
          if (!dedicationInput.value.trim()) {
            dedicationInput.value = phrase;
          } else {
            dedicationInput.value = `${dedicationInput.value.trim()} · ${phrase}`;
          }
          dedicationInput.focus();
        }
      });
    });

    // Form Submission
    const offeringForm = document.getElementById('offering-form');
    const thankyouPanel = document.getElementById('thankyou-panel');
    const formError = document.getElementById('form-error');

    if (offeringForm) {
      offeringForm.addEventListener('submit', (e) => {
        e.preventDefault();
        formError.classList.add('hidden');

        const nameVal = document.getElementById('donor-name').value.trim();
        const emailVal = document.getElementById('donor-email').value.trim();
        const dedicationVal = dedicationInput.value.trim();
        const visibility = offeringForm.querySelector('input[name="visibility"]:checked').value;

        if (!nameVal) {
          formError.textContent = 'Please enter your name for your certificate of offering.';
          formError.classList.remove('hidden');
          document.getElementById('donor-name').focus();
          return;
        }
        if (!emailVal || !emailVal.includes('@')) {
          formError.textContent = 'Please enter a valid email address for your digital certificate and receipt.';
          formError.classList.remove('hidden');
          document.getElementById('donor-email').focus();
          return;
        }

        // Live counter increment (capped at 36,000)
        offeredPieces = Math.min(MAX_PIECES, offeredPieces + selectedPieces);
        updateProgressUI();

        // Add to public Dedication Wall if public
        if (visibility === 'public') {
          dedications.unshift({
            name: nameVal,
            location: 'Global Devotee',
            pieces: selectedPieces,
            date: 'Just now',
            prayer: dedicationVal || 'May all beings be healed in body and mind.'
          });
          renderDedications(document.getElementById('dedication-search')?.value || '');
        }

        // Populate Certificate Preview
        const usdTotal = selectedPieces * BASE_USD_PER_PIECE;
        document.getElementById('cert-name').textContent = nameVal;
        document.getElementById('cert-pieces').textContent = `${selectedPieces.toLocaleString('en-US')} ${selectedPieces === 1 ? 'piece' : 'pieces'} of Lapis Lazuli (${formatCurrency(usdTotal, selectedCurrency)})`;
        document.getElementById('cert-dedication').textContent = dedicationVal ? `“${dedicationVal}”` : '“May all sentient beings be free from suffering.”';
        document.getElementById('cert-email').textContent = emailVal;

        const shareText = encodeURIComponent(
          `I just made an offering toward the 8-metre Lapis Lazuli Medicine Buddha at Healing Valley, Bhutan. May its healing light bring well-being to all beings.`
        );
        document.getElementById('share-whatsapp').href = `https://wa.me/?text=${shareText}`;
        document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?quote=${shareText}&u=${encodeURIComponent(window.location.href)}`;

        offeringForm.classList.add('hidden');
        thankyouPanel.classList.remove('hidden');
        thankyouPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    // WeChat Copy Button
    const wechatBtn = document.getElementById('share-wechat');
    if (wechatBtn) {
      wechatBtn.addEventListener('click', () => {
        const msg = 'I just made an offering toward the 8-metre Lapis Lazuli Medicine Buddha at Healing Valley, Bhutan. May its healing light bring well-being to all beings.';
        navigator.clipboard?.writeText(msg).catch(() => {});
        document.getElementById('wechat-copied').classList.remove('hidden');
      });
    }

    // Make Another Offering
    const makeAnotherBtn = document.getElementById('make-another-btn');
    if (makeAnotherBtn) {
      makeAnotherBtn.addEventListener('click', () => {
        thankyouPanel.classList.add('hidden');
        offeringForm.classList.remove('hidden');
        document.getElementById('wechat-copied').classList.add('hidden');
      });
    }

    // Dedication Wall Search
    const searchInput = document.getElementById('dedication-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        renderDedications(e.target.value);
      });
    }

    // FAQ Accordion
    document.querySelectorAll('.faq-btn').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!expanded));
        const panel = trigger.nextElementSibling;
        const icon = trigger.querySelector('span[aria-hidden="true"]');
        if (panel) panel.classList.toggle('hidden', expanded);
        if (icon) icon.textContent = expanded ? '+' : '−';
      });
    });
  }

  /* ──────────────────────────────────────────────────────────────────────────
     6. INITIALIZATION
     ────────────────────────────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initControls();
    updateProgressUI();
    updatePricingUI();
    renderDedications();
    initGSAPAnimations();
  });
})();
