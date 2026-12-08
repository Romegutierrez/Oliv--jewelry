/**
 * OLIVÉ — Interactive behavior
 * - Mobile navigation
 * - Header scroll state
 * - Search panel + product filtering
 * - Product rendering (Best Sellers + Catalog)
 * - Category filtering
 * - Shopping cart (add/remove/qty/total) with localStorage
 * - Contact form validation
 * - Scroll reveal animations
 * - Back to top
 */
(() => {
  'use strict';

  // --------------------------------------------------
  // DATA
  // --------------------------------------------------
  const PRODUCTS = [
    {
      id: 'olive-pearl-drop-earrings',
      name: 'Aretes Perla Drop',
      category: 'earrings',
      price: 128,
      image: 'img/product-2.jpg',
      alt: 'Aretes Perla Drop de OLIVÉ',
      bestseller: true
    },
    {
      id: 'olive-signet-ring',
      name: 'Anillo Sello Olive',
      category: 'rings',
      price: 145,
      image: 'img/product-4.jpg',
      alt: 'Anillo Sello Olive de OLIVÉ',
      bestseller: true
    },
    {
      id: 'olive-luna-pendant',
      name: 'Collar Dije Luna',
      category: 'necklaces',
      price: 168,
      image: 'img/product-3.jpg',
      alt: 'Collar Dije Luna de OLIVÉ',
      bestseller: true
    },
    {
      id: 'olive-sculpted-bracelet',
      name: 'Brazalete Dorado Sculpted',
      category: 'bracelets',
      price: 132,
      image: 'img/product-6.jpg',
      alt: 'Brazalete Dorado Sculpted de OLIVÉ',
      bestseller: false
    },
    {
      id: 'olive-petal-studs',
      name: 'Aretes Pétalo',
      category: 'earrings',
      price: 98,
      image: 'img/product-7.jpg',
      alt: 'Aretes Pétalo de OLIVÉ',
      bestseller: false
    },
    {
      id: 'olive-heritage-chain',
      name: 'Collar Cadena Heritage',
      category: 'necklaces',
      price: 185,
      image: 'img/product-1.jpg',
      alt: 'Collar Cadena Heritage de OLIVÉ',
      bestseller: true
    },
    {
      id: 'olive-vintage-bloom-ring',
      name: 'Anillo Vintage Bloom',
      category: 'rings',
      price: 156,
      image: 'img/product-8.jpg',
      alt: 'Anillo Vintage Bloom de OLIVÉ',
      bestseller: false
    },
    {
      id: 'olive-silk-ribbon-brooch',
      name: 'Anillo Aura de Cristal',
      category: 'rings',
      price: 110,
      image: 'img/product-5.jpg',
      alt: 'Anillo Aura de Cristal de OLIVÉ',
      bestseller: false
    }
  ];

  const STORAGE_KEY = 'olive_cart_v1';

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------
  let cart = loadCart();
  let activeFilter = 'all';
  let searchTerm = '';

  // --------------------------------------------------
  // ELEMENTS
  // --------------------------------------------------
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close');
  const mainNav = document.getElementById('main-nav');
  const navOverlay = document.getElementById('nav-overlay');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  const searchToggle = document.getElementById('search-toggle');
  const searchPanel = document.getElementById('search-panel');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('site-search');
  const searchHint = document.getElementById('search-hint');

  const cartToggle = document.getElementById('cart-toggle');
  const cartClose = document.getElementById('cart-close');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartItemsEl = document.getElementById('cart-items');
  const cartCountEl = document.getElementById('cart-count');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutMsg = document.getElementById('checkout-msg');

  const bestsellersGrid = document.getElementById('bestsellers-grid');
  const catalogGrid = document.getElementById('catalog-grid');
  const catalogCount = document.getElementById('catalog-count');
  const catalogEmpty = document.getElementById('catalog-empty');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const filterLinks = Array.from(document.querySelectorAll('[data-filter-link]'));

  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  const backToTop = document.getElementById('back-to-top');

  // --------------------------------------------------
  // UTILITIES
  // --------------------------------------------------
  function formatPrice(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getCategoryLabel(category) {
    const labels = {
      earrings: 'Aretes',
      necklaces: 'Collares',
      rings: 'Anillos',
      bracelets: 'Pulseras'
    };
    return labels[category] || category;
  }

  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn(...args), delay);
    };
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // --------------------------------------------------
  // HEADER / SCROLL
  // --------------------------------------------------
  function handleHeaderScroll() {
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  }

  function handleBackToTopVisibility() {
    const show = window.scrollY > 700;
    backToTop.classList.toggle('show', show);
  }
  // --------------------------------------------------
  // MOBILE NAV
  // --------------------------------------------------
  function openNav() {
    closeCart();
    closeSearch();
    mainNav.classList.add('open');
    navOverlay.classList.add('show');
    menuToggle.setAttribute('aria-expanded', 'true');
    header.classList.add('menu-open');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    mainNav.classList.remove('open');
    navOverlay.classList.remove('show');
    menuToggle.setAttribute('aria-expanded', 'false');
    header.classList.remove('menu-open');
    document.body.classList.remove('nav-open');
  }

  function setupNav() {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.contains('open');
      if (isOpen) closeNav();
      else openNav();
    });

    menuClose.addEventListener('click', closeNav);

    navOverlay.addEventListener('click', () => {
      closeNav();
      closeCart();
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeNav();
      });
    });

    // Close mobile nav if resized to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 980) {
          closeNav();
          navOverlay.classList.remove('show');
        }
      }, 100);
    });
  }

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------
  function openSearch() {
    closeNav();
    closeCart();
    searchPanel.classList.add('open');
    searchPanel.setAttribute('aria-hidden', 'false');
    searchToggle.setAttribute('aria-expanded', 'true');
    // Focus after transition begins
    window.setTimeout(() => searchInput.focus({ preventScroll: true }), 120);
  }

  function closeSearch() {
    searchPanel.classList.remove('open');
    searchPanel.setAttribute('aria-hidden', 'true');
    searchToggle.setAttribute('aria-expanded', 'false');
  }

  function clearSearch() {
    searchInput.value = '';
    searchTerm = '';
    applyFilters();
    updateSearchHint();
  }

  function updateSearchHint(defaultText) {
    if (defaultText) {
      searchHint.textContent = defaultText;
      return;
    }
    if (searchTerm) {
      searchHint.textContent = 'Mostrando resultados para "' + searchTerm + '". Borra el campo para ver todas las piezas.';
    } else {
      searchHint.textContent = 'Prueba con “aretes”, “anillo” o “collar”.';
    }
  }

  function setupSearch() {
    searchToggle.addEventListener('click', () => {
      const isOpen = searchPanel.classList.contains('open');
      if (isOpen) {
        closeSearch();
      } else {
        openSearch();
      }
    });

    searchClose.addEventListener('click', () => {
      closeSearch();
      // Keep filter state? clear search for clarity
      if (searchInput.value.trim()) {
        clearSearch();
      }
    });

    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      applyFilters();
      updateSearchHint();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSearch();
        searchToggle.focus();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        // Scroll to catalog when searching
        const catalogSection = document.getElementById('catalog');
        if (catalogSection && searchTerm) {
          const headerH = header.offsetHeight;
          const top = catalogSection.getBoundingClientRect().top + window.scrollY - headerH - 16;
          window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      }
    });
  }
  // --------------------------------------------------
  // CART (localStorage)
  // --------------------------------------------------
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Sanitize
      return parsed
        .filter(item => item && typeof item.id === 'string' && Number.isFinite(Number(item.qty)))
        .map(item => ({
          id: item.id,
          qty: Math.max(1, Math.min(99, Math.floor(Number(item.qty))))
        }))
        .filter(item => PRODUCTS.some(p => p.id === item.id));
    } catch (err) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      // localStorage unavailable; cart still works in memory
    }
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartSubtotal() {
    return cart.reduce((sum, item) => {
      const product = PRODUCTS.find(p => p.id === item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    renderCart();
    openCart();
    announceCheckout('');
  }

  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
  }

  function updateQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(productId);
      return;
    }
    if (item.qty > 99) item.qty = 99;

    saveCart();
    renderCart();
  }

  function renderCart() {
    const count = getCartCount();
    cartCountEl.textContent = String(count);
    cartCountEl.classList.toggle('show', count > 0);
    cartToggle.setAttribute('aria-label', count > 0 ? 'Abrir carrito, ' + count + ' artículo' + (count === 1 ? '' : 's') : 'Abrir carrito');

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <p class="cart-empty-title">Tu bolsa está vacía</p>
          <p class="cart-empty-text">Descubre una pieza que amarás y conservarás por años.</p>
          <a href="#catalog" class="btn-primary" id="empty-cart-cta">Explorar el catálogo</a>
        </div>
      `;
      const emptyCta = document.getElementById('empty-cart-cta');
      if (emptyCta) {
        emptyCta.addEventListener('click', (e) => {
          e.preventDefault();
          closeCart();
          scrollToTarget('#catalog');
        });
      }
    } else {
      cartItemsEl.innerHTML = cart.map(item => {
        const product = PRODUCTS.find(p => p.id === item.id);
        if (!product) return '';
        return `
          <article class="cart-item" data-id="${escapeHTML(product.id)}">
            <img class="cart-item-img" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}">
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h3 class="cart-item-name">${escapeHTML(product.name)}</h3>
                <button class="cart-item-remove" type="button" data-action="remove" data-id="${escapeHTML(product.id)}" aria-label="Eliminar ${escapeHTML(product.name)}">&times;</button>
              </div>
              <p class="cart-item-category">${escapeHTML(getCategoryLabel(product.category))}</p>
              <div class="cart-item-bottom">
                <div class="cart-qty" aria-label="Controles de cantidad">
                  <button class="cart-qty-btn" type="button" data-action="decrease" data-id="${escapeHTML(product.id)}" aria-label="Disminuir cantidad de ${escapeHTML(product.name)}">−</button>
                  <span class="cart-qty-num" aria-live="polite">${item.qty}</span>
                  <button class="cart-qty-btn" type="button" data-action="increase" data-id="${escapeHTML(product.id)}" aria-label="Aumentar cantidad de ${escapeHTML(product.name)}">+</button>
                </div>
                <p class="cart-item-price">${formatPrice(product.price * item.qty)}</p>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    const subtotal = getCartSubtotal();
    cartSubtotalEl.textContent = formatPrice(subtotal);
    cartTotalEl.textContent = formatPrice(subtotal);
  }

  function openCart() {
    closeNav();
    closeSearch();
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('show');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('cart-open');
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('show');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('cart-open');
  }

  function announceCheckout(message) {
    checkoutMsg.textContent = message;
  }

  function setupCart() {
    cartToggle.addEventListener('click', () => {
      const isOpen = cartDrawer.classList.contains('open');
      if (isOpen) closeCart();
      else openCart();
    });

    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      if (!id) return;

      if (action === 'remove') removeFromCart(id);
      if (action === 'increase') updateQty(id, 1);
      if (action === 'decrease') updateQty(id, -1);
    });

    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        announceCheckout('Tu bolsa está vacía. Agrega una pieza para comenzar tu pedido.');
        return;
      }
      announceCheckout('El pago en línea no está disponible en esta demo. Tu selección se ha guardado en tu bolsa.');
    });

    // Close drawers on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (cartDrawer.classList.contains('open')) {
          closeCart();
          cartToggle.focus();
        }
        if (mainNav.classList.contains('open')) {
          closeNav();
          menuToggle.focus();
        }
        if (searchPanel.classList.contains('open')) {
          closeSearch();
          searchToggle.focus();
        }
      }
    });

    renderCart();
  }
  // --------------------------------------------------
  // PRODUCTS RENDERING
  // --------------------------------------------------
  function createProductCard(product, options) {
    const opts = options || {};
    const showBadge = opts.badge ? '<span class="product-badge">' + escapeHTML(opts.badge) + '</span>' : '';
    return `
      <article class="product-card" data-category="${escapeHTML(product.category)}" data-id="${escapeHTML(product.id)}">
        <div class="product-media">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.alt)}" loading="lazy">
          <div class="product-media-overlay" aria-hidden="true"></div>
          ${showBadge}
          <div class="product-actions">
            <button class="btn-add-cart" type="button" data-add-to-cart="${escapeHTML(product.id)}" aria-label="Añadir ${escapeHTML(product.name)} al carrito">
              Añadir a la bolsa
            </button>
          </div>
        </div>
        <div class="product-info">
          <div class="product-meta">
            <p class="product-category">${escapeHTML(getCategoryLabel(product.category))}</p>
            <h3 class="product-name">${escapeHTML(product.name)}</h3>
          </div>
          <p class="product-price">${formatPrice(product.price)}</p>
        </div>
      </article>
    `;
  }

  function renderProducts() {
    const bestsellers = PRODUCTS.filter(p => p.bestseller).slice(0, 4);
    bestsellersGrid.innerHTML = bestsellers.map(p => createProductCard(p)).join('');

    catalogGrid.innerHTML = PRODUCTS.map(p => createProductCard(p)).join('');
    updateCatalogCount();
  }

  function updateCatalogCount() {
    const visible = Array.from(catalogGrid.querySelectorAll('.product-card:not(.is-hidden)')).length;
    catalogCount.textContent = String(visible);
    catalogEmpty.classList.toggle('show', visible === 0);
  }

  function applyFilters() {
    const cards = Array.from(catalogGrid.querySelectorAll('.product-card'));
    const normalizedSearch = searchTerm.trim().toLowerCase();

    cards.forEach(card => {
      const category = card.getAttribute('data-category');
      const id = card.getAttribute('data-id');
      const product = PRODUCTS.find(p => p.id === id);

      const matchesCategory = activeFilter === 'all' || category === activeFilter;

      let matchesSearch = true;
      if (normalizedSearch && product) {
        const name = product.name.toLowerCase();
        const category = product.category.toLowerCase();
        const label = getCategoryLabel(product.category).toLowerCase();
        // Match name, exact/plural category, or label; avoid "ring" matching "earrings"
        const term = normalizedSearch;
        const isRingQuery = term === 'ring' || term === 'rings';
        const isEarringQuery = term === 'earring' || term === 'earrings';
        if (isRingQuery) {
          matchesSearch = category === 'rings' || (name.includes('ring') && !name.includes('earring'));
        } else if (isEarringQuery) {
          matchesSearch = category === 'earrings' || name.includes('earring');
        } else {
          const haystack = (name + ' ' + category + ' ' + label).toLowerCase();
          matchesSearch = haystack.indexOf(term) !== -1;
        }
      }

      const visible = matchesCategory && matchesSearch;
      card.classList.toggle('is-hidden', !visible);
    });

    updateCatalogCount();
  }

  function setActiveFilter(filter, options) {
    const opts = options || {};
    activeFilter = filter;

    filterButtons.forEach(btn => {
      const isActive = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    applyFilters();

    if (opts.scrollToCatalog) {
      scrollToTarget('#catalog');
    }
  }

  function setupFilters() {
    filterButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        // When user picks a category manually, keep search but apply both (honest behavior)
        setActiveFilter(filter);
      });
    });

    // Links that filter the catalog (collection cards, footer links)
    filterLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const filter = link.getAttribute('data-filter-link') || 'all';
        e.preventDefault();
        setActiveFilter(filter, { scrollToCatalog: true });
        closeNav();
      });
    });
  }

  function setupProductActions() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;
      const id = btn.getAttribute('data-add-to-cart');
      if (!id) return;

      addToCart(id);

      // Button feedback
      const original = btn.textContent;
      btn.textContent = 'Añadido';
      btn.disabled = true;
      window.setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 900);
    });
  }
  // --------------------------------------------------
  // SMOOTH SCROLL / ANCHOR OFFSET
  // --------------------------------------------------
  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    const headerH = header.offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
  }

  function setupAnchorLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      // Skip filter links (handled separately)
      if (link.hasAttribute('data-filter-link')) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeNav();
      scrollToTarget(href);

      // Update hash without jump
      history.pushState(null, '', href);
    });
  }

  // --------------------------------------------------
  // ACTIVE NAV LINK ON SCROLL
  // --------------------------------------------------
  function setupActiveNav() {
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function updateActive() {
      const offset = header.offsetHeight + 140;
      let currentId = '';

      sections.forEach(section => {
        const top = section.offsetTop - offset;
        const bottom = top + section.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) {
          currentId = section.id;
        }
      });

      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        const matches = href === '#' + currentId;
        link.classList.toggle('active', matches);
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  // --------------------------------------------------
  // CONTACT FORM
  // --------------------------------------------------
  function showFieldError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }

  function clearErrors() {
    showFieldError('error-name', '');
    showFieldError('error-email', '');
    showFieldError('error-subject', '');
    showFieldError('error-message', '');
    const inputs = contactForm.querySelectorAll('.form-input');
    inputs.forEach(input => input.classList.remove('has-error'));
    formFeedback.className = 'form-feedback';
    formFeedback.textContent = '';
  }

  function setFieldError(input, errorId, message) {
    input.classList.add('has-error');
    showFieldError(errorId, message);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setupContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const subjectInput = document.getElementById('contact-subject');
      const messageInput = document.getElementById('contact-message');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();

      let ok = true;

      if (!name) {
        setFieldError(nameInput, 'error-name', 'Por favor, escribe tu nombre.');
        ok = false;
      } else if (name.length < 2) {
        setFieldError(nameInput, 'error-name', 'Por favor, escribe un nombre completo.');
        ok = false;
      }

      if (!email) {
        setFieldError(emailInput, 'error-email', 'Por favor, escribe tu correo electrónico.');
        ok = false;
      } else if (!isValidEmail(email)) {
        setFieldError(emailInput, 'error-email', 'Por favor, ingresa un correo válido (ej. tu@correo.com).');
        ok = false;
      }

      if (!subject) {
        setFieldError(subjectInput, 'error-subject', 'Por favor, indica un asunto.');
        ok = false;
      } else if (subject.length < 3) {
        setFieldError(subjectInput, 'error-subject', 'Por favor, escribe un asunto un poco más descriptivo.');
        ok = false;
      }

      if (!message) {
        setFieldError(messageInput, 'error-message', 'Por favor, escribe tu mensaje.');
        ok = false;
      } else if (message.length < 10) {
        setFieldError(messageInput, 'error-message', 'Por favor, escribe un poco más para que podamos ayudarte mejor (mínimo 10 caracteres).');
        ok = false;
      }

      if (!ok) {
        formFeedback.className = 'form-feedback error';
        formFeedback.textContent = 'Por favor, revisa los campos resaltados e inténtalo de nuevo.';
        return;
      }

      // Sin backend en este proyecto estático: mostramos una confirmación clara.
      formFeedback.className = 'form-feedback success';
      formFeedback.textContent = 'Gracias, ' + name.split(/\s+/)[0] + '. Tu mensaje está listo para enviarse. Para conectarlo a tu bandeja de entrada, vincula este formulario a un servicio o endpoint de backend.';
      contactForm.reset();

      // Remove success message after a while
      window.setTimeout(() => {
        if (formFeedback.classList.contains('success')) {
          formFeedback.className = 'form-feedback';
          formFeedback.textContent = '';
        }
      }, 8000);
    });

    // Clear error on input
    contactForm.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('has-error');
        const field = input.id.replace('contact-', '');
        showFieldError('error-' + field, '');
        if (formFeedback.classList.contains('error')) {
          formFeedback.className = 'form-feedback';
          formFeedback.textContent = '';
        }
      });
    });
  }
  // --------------------------------------------------
  // REVEAL ON SCROLL
  // --------------------------------------------------
  function setupReveal() {
    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (elements.length === 0) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    elements.forEach(el => observer.observe(el));
  }

  // --------------------------------------------------
  // BACK TO TOP
  // --------------------------------------------------
  function setupBackToTop() {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    });
  }

  // --------------------------------------------------
  // GLOBAL SCROLL HANDLER
  // --------------------------------------------------
  function setupScroll() {
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        handleHeaderScroll();
        handleBackToTopVisibility();
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // Initial state
    handleHeaderScroll();
    handleBackToTopVisibility();
  }

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  function init() {
    setupNav();
    setupSearch();
    setupCart();
    renderProducts();
    setupFilters();
    setupProductActions();
    setupAnchorLinks();
    setupActiveNav();
    setupContactForm();
    setupReveal();
    setupBackToTop();
    setupScroll();

    // If page loads with a hash, scroll to it with offset
    if (window.location.hash) {
      const hash = window.location.hash;
      const target = document.querySelector(hash);
      if (target) {
        window.setTimeout(() => {
          scrollToTarget(hash);
        }, 60);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
