/* ============================================================
   LA ESPIGA DORADA - V3: VIBRANT MEXICAN / FIESTA
   Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  // ---- State ----
  let currentLang = 'es'; // Default: Spanish

  // ---- DOM Cache ----
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('navLinks');
  const langToggle  = document.getElementById('langToggle');
  const heroVideo   = document.getElementById('heroVideo');
  const orderForm   = document.getElementById('orderForm');
  const toast       = document.getElementById('toast');
  const toastMsg    = document.getElementById('toastMsg');

  // ===========================================================
  // 1. LANGUAGE TOGGLE
  // ===========================================================
  function setLanguage(lang) {
    currentLang = lang;

    // Update all elements with data-en / data-es
    document.querySelectorAll('[data-en][data-es]').forEach(el => {
      const text = el.getAttribute(`data-${lang}`);
      if (text !== null) {
        // Use innerHTML for elements that may contain <br> tags
        if (text.includes('<br') || text.includes('&')) {
          el.innerHTML = text;
        } else {
          el.textContent = text;
        }
      }
    });

    // Update placeholders
    document.querySelectorAll(`[data-${lang}-placeholder]`).forEach(el => {
      el.placeholder = el.getAttribute(`data-${lang}-placeholder`);
    });

    // Update select options
    document.querySelectorAll('select option[data-en][data-es]').forEach(opt => {
      opt.textContent = opt.getAttribute(`data-${lang}`);
    });

    // Update the toggle button itself
    const flag  = langToggle.querySelector('.lang-flag');
    const label = langToggle.querySelector('.lang-label');
    if (lang === 'es') {
      flag.textContent  = '\u{1F1FA}\u{1F1F8}'; // US flag
      label.textContent = 'EN';
    } else {
      flag.textContent  = '\u{1F1F2}\u{1F1FD}'; // MX flag
      label.textContent = 'ES';
    }

    // Update HTML lang attribute
    document.documentElement.lang = lang;
  }

  langToggle.addEventListener('click', () => {
    const next = currentLang === 'es' ? 'en' : 'es';
    setLanguage(next);
  });

  // ===========================================================
  // 2. NAVBAR SCROLL EFFECT
  // ===========================================================
  let lastScroll = 0;

  function handleScroll() {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = scrollY;
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  // ===========================================================
  // 3. HAMBURGER MENU
  // ===========================================================
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Close nav when clicking outside
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    }
  });

  // ===========================================================
  // 4. VIDEO AUTOPLAY FORCE
  // ===========================================================
  function forceVideoPlay() {
    if (heroVideo) {
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay blocked — try muted play
          heroVideo.muted = true;
          heroVideo.play().catch(() => {});
        });
      }
    }
  }

  if (heroVideo) {
    // Force play on load
    heroVideo.addEventListener('loadeddata', forceVideoPlay);

    // Restart if paused
    heroVideo.addEventListener('pause', () => {
      setTimeout(forceVideoPlay, 100);
    });

    // Restart on ended (in case loop attr fails)
    heroVideo.addEventListener('ended', () => {
      heroVideo.currentTime = 0;
      forceVideoPlay();
    });

    // Force on visibility change (tab switch)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        forceVideoPlay();
      }
    });

    // Initial attempt
    forceVideoPlay();
  }

  // ===========================================================
  // 5. MENU TABS
  // ===========================================================
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuContents = document.querySelectorAll('.menu-content');

  menuTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');

      // Remove active from all tabs + contents
      menuTabs.forEach(t => t.classList.remove('active'));
      menuContents.forEach(c => c.classList.remove('active'));

      // Activate clicked tab
      tab.classList.add('active');
      const targetContent = document.getElementById(`tab-${target}`);
      if (targetContent) {
        targetContent.classList.add('active');

        // Re-trigger animations on the newly visible tab's items
        targetContent.querySelectorAll('.animate-in').forEach(el => {
          el.classList.remove('visible');
          void el.offsetWidth; // force reflow
          el.classList.add('visible');
        });
      }
    });
  });

  // ===========================================================
  // 6. SCROLL ANIMATIONS (Intersection Observer)
  // ===========================================================
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-in').forEach(el => {
    observer.observe(el);
  });

  // ===========================================================
  // 7. ORDER FORM SUBMISSION
  // ===========================================================
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Show success toast
      showToast();

      // Reset form
      orderForm.reset();
    });
  }

  function showToast() {
    // Update toast message based on current language
    if (toastMsg) {
      toastMsg.textContent = toastMsg.getAttribute(`data-${currentLang}`);
    }
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  // ===========================================================
  // 8. SMOOTH SCROLL for NAV LINKS
  // ===========================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const yOffset = -76; // navbar height
        const y = targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  // ===========================================================
  // 9. ACTIVE NAV LINK HIGHLIGHT
  // ===========================================================
  const sections = document.querySelectorAll('section[id]');

  function highlightNav() {
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          link.style.background = 'var(--pink)';
          link.style.color = 'var(--white)';
        } else {
          link.style.background = '';
          link.style.color = '';
        }
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });

  // ===========================================================
  // 10. INITIALIZE
  // ===========================================================
  // Set initial language to Spanish
  setLanguage('es');

  // Initial scroll check
  handleScroll();
  highlightNav();

})();
