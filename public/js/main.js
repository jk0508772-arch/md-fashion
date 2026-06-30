/* MD Shop - Main JavaScript */

document.addEventListener('DOMContentLoaded', function () {

  // ── Navbar scroll effect ──────────────────────────────
  const header = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      header && header.classList.add('scrolled');
      backToTop && backToTop.classList.add('visible');
    } else {
      header && header.classList.remove('scrolled');
      backToTop && backToTop.classList.remove('visible');
    }
  });

  // ── Mobile Menu ───────────────────────────────────────
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
      const spans = mobileMenuBtn.querySelectorAll('span');
      if (navLinks.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
  }

  // ── Search Overlay ────────────────────────────────────
  const searchToggle = document.getElementById('searchToggle');
  const searchOverlay = document.getElementById('searchOverlay');
  const closeSearch = document.getElementById('closeSearch');

  if (searchToggle) {
    searchToggle.addEventListener('click', function () {
      searchOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => searchOverlay.querySelector('input').focus(), 100);
    });
  }
  if (closeSearch) {
    closeSearch.addEventListener('click', closeSearchFn);
  }
  if (searchOverlay) {
    searchOverlay.addEventListener('click', function (e) {
      if (e.target === searchOverlay) closeSearchFn();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeSearchFn();
      navLinks && navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  function closeSearchFn() {
    searchOverlay && searchOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ── Flash Message Auto-Dismiss ────────────────────────
  document.querySelectorAll('.flash').forEach(function (msg) {
    setTimeout(() => msg.style.display = 'none', 5000);
  });
  document.querySelectorAll('.flash-close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      this.closest('.flash').style.display = 'none';
    });
  });

  // ── Shop Filter Sidebar Toggle (mobile) ───────────────
  const filterToggle = document.getElementById('filterToggle');
  const shopSidebar = document.getElementById('shopSidebar');

  if (filterToggle && shopSidebar) {
    filterToggle.addEventListener('click', function () {
      shopSidebar.classList.toggle('open');
      document.body.style.overflow = shopSidebar.classList.contains('open') ? 'hidden' : '';
    });
    document.addEventListener('click', function (e) {
      if (shopSidebar.classList.contains('open') && !shopSidebar.contains(e.target) && e.target !== filterToggle) {
        shopSidebar.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // ── Product Grid / List View Toggle ──────────────────
  document.querySelectorAll('.view-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const grid = document.getElementById('productsGrid');
      if (grid) {
        if (this.dataset.view === 'list') {
          grid.classList.add('list-view');
        } else {
          grid.classList.remove('list-view');
        }
      }
    });
  });

  // ── Newsletter Subscription ───────────────────────────
  window.subscribeNewsletter = function (e) {
    e.preventDefault();
    const input = e.target.querySelector('input[type="email"]');
    if (input && input.value) {
      showToast('Thank you for subscribing! 🎉', 'success');
      input.value = '';
    }
  };

  // ── Toast Notification ────────────────────────────────
  window.showToast = function (message, type = 'success') {
    const container = document.getElementById('flashMessages') || createFlashContainer();
    const toast = document.createElement('div');
    toast.className = `flash flash-${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message} <button class="flash-close"><i class="fas fa-times"></i></button>`;
    container.appendChild(toast);
    toast.querySelector('.flash-close').addEventListener('click', () => toast.remove());
    setTimeout(() => toast.remove(), 4000);
  };

  function createFlashContainer() {
    const div = document.createElement('div');
    div.id = 'flashMessages';
    div.className = 'flash-messages';
    document.body.appendChild(div);
    return div;
  }

  // ── Scroll reveal animations ──────────────────────────
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.product-card, .category-card, .value-card, .feature-item, .stat-card').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  // ── Add reveal CSS dynamically ────────────────────────
  const revealStyle = document.createElement('style');
  revealStyle.textContent = `
    .reveal { opacity: 0; transform: translateY(20px); transition: opacity 0.6s ease, transform 0.6s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
    .product-card.reveal:nth-child(2) { transition-delay: 0.1s; }
    .product-card.reveal:nth-child(3) { transition-delay: 0.2s; }
    .product-card.reveal:nth-child(4) { transition-delay: 0.3s; }
  `;
  document.head.appendChild(revealStyle);

  // ── Products list view styles ─────────────────────────
  const listStyle = document.createElement('style');
  listStyle.textContent = `
    .list-view { grid-template-columns: 1fr !important; }
    .list-view .product-card { display: grid; grid-template-columns: 200px 1fr; }
    .list-view .product-img-wrap { aspect-ratio: unset; height: 200px; }
    .list-view .product-cart-overlay { position: static; transform: none; background: none; padding: 0; margin-top: 12px; }
    .list-view .btn-add-cart { max-width: 200px; }
    @media (max-width: 640px) {
      .list-view .product-card { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(listStyle);

});
