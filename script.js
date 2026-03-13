/* =============================================
   JASMEEN – Computer Faculty Portfolio
   script.js | Modern Vanilla JS
   ============================================= */

'use strict';

// ---- Utility: query selector helpers ----
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

// =============================================
// 1. NAVBAR – Sticky, Active Link, Mobile Menu
// =============================================
(function initNavbar() {
  const navbar   = $('#navbar');
  const toggle   = $('#navToggle');
  const navLinks = $('#navLinks');
  const links    = $$('.nav-links a[href^="#"]');

  // Scroll-based classes
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile hamburger toggle
  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile menu when a link is clicked
  links.forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    });
  });

  // Active link on scroll using IntersectionObserver
  const sections = $$('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        const active = links.find(a => a.getAttribute('href') === `#${e.target.id}`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(s => observer.observe(s));
})();

// =============================================
// 2. DARK MODE TOGGLE
// =============================================
(function initDarkMode() {
  const btn  = $('#darkToggle');
  const icon = $('#darkIcon');

  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    icon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  };

  // Restore saved preference (or system preference)
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved ? saved === 'dark' : prefersDark);

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(!isDark);
  });
})();

// =============================================
// 3. SCROLL-TRIGGERED ANIMATIONS
// =============================================
(function initAnimations() {
  const elements = $$('[data-animate]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
})();

// =============================================
// 4. SKILL BARS ANIMATION
// =============================================
(function initSkillBars() {
  const bars = $$('.skill-bar[data-percent]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const bar = e.target;
        // Slight delay to let card fade in first
        setTimeout(() => {
          bar.style.width = bar.dataset.percent + '%';
        }, 300);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
})();

// =============================================
// 5. PORTFOLIO FILTER
// =============================================
(function initPortfolioFilter() {
  const btns  = $$('.filter-btn');
  const cards = $$('.portfolio-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Active state
      btns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', false); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', true);

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        // Re-trigger animation
        if (match) {
          card.classList.remove('visible');
          requestAnimationFrame(() => card.classList.add('visible'));
        }
      });
    });
  });

  // Show all cards initially as visible
  cards.forEach(c => c.classList.add('visible'));
})();

// =============================================
// 6. TESTIMONIALS CAROUSEL
// =============================================
(function initTestimonials() {
  const track  = $('#testimonialsTrack');
  const prev   = $('#tPrev');
  const next   = $('#tNext');
  const dotsWrap = $('#tDots');

  if (!track) return;

  const cards     = $$('.testimonial-card', track);
  let current     = 0;

  // Items visible: 2 on desktop, 1 on mobile
  const getVisible = () => window.innerWidth <= 768 ? 1 : 2;

  const maxIndex = () => Math.max(0, cards.length - getVisible());

  // Build dots
  const buildDots = () => {
    dotsWrap.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = 't-dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  };

  const updateDots = () => {
    $$('.t-dot', dotsWrap).forEach((d, i) => d.classList.toggle('active', i === current));
  };

  const goTo = (idx) => {
    current = Math.max(0, Math.min(idx, maxIndex()));
    // Calculate card width + gap
    const card    = cards[0];
    const gap     = 24; // 1.5rem in px
    const offset  = current * (card.offsetWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  };

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + 1 > maxIndex() ? 0 : current + 1), 5000);

  [prev, next].forEach(btn => {
    btn.addEventListener('click', () => { clearInterval(autoTimer); autoTimer = setInterval(() => goTo(current + 1 > maxIndex() ? 0 : current + 1), 5000); });
  });

  // Touch / swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? goTo(current + 1) : goTo(current - 1);
  });

  buildDots();

  // Rebuild on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { buildDots(); goTo(Math.min(current, maxIndex())); }, 200);
  });
})();

// =============================================
// 7. CONTACT FORM
// =============================================
(function initContactForm() {
  const form    = $('#contactForm');
  const success = $('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const inputs = $$('input, textarea', form);
    let valid = true;
    inputs.forEach(input => {
      input.style.borderColor = '';
      if (input.required && !input.value.trim()) {
        input.style.borderColor = '#ef4444';
        valid = false;
      }
    });
    if (!valid) return;

    // Simulate submission (replace with actual fetch/EmailJS/etc.)
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
      success.hidden = false;
      setTimeout(() => { success.hidden = true; }, 5000);
    }, 1500);
  });
})();

// =============================================
// 8. SCROLL TO TOP BUTTON
// =============================================
(function initScrollTop() {
  const btn = $('#scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// =============================================
// 9. SMOOTH HOVER for Gallery items
// =============================================
(function initGallery() {
  $$('.gallery-placeholder').forEach(item => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'img');
  });
})();

// =============================================
// 10. REVEAL hero immediately on load
// =============================================
window.addEventListener('DOMContentLoaded', () => {
  $$('#hero [data-animate]').forEach(el => {
    setTimeout(() => el.classList.add('visible'), 100);
  });
});
