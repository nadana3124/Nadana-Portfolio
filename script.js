/* =====================================================================
   Nadanapriyadharshini S — Portfolio Interactive Logic
   Theme persistence, navigation, scroll reveals, PDF viewer controls,
   copy email, and validated mailto contact form.
   ===================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'np-portfolio-theme';
  var RING_CIRCUMFERENCE = 2 * Math.PI * 21; // r="21" -> ~131.95

  /* ---------- Theme Toggle & Persistence ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeColorMeta = document.getElementById('themeColorMeta');

  function applyTheme(theme, save) {
    var next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', next === 'light' ? '#f8fafc' : '#050816');
    }

    if (themeToggle) {
      var isLight = next === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
      themeToggle.setAttribute(
        'title',
        isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
    }

    if (save) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (err) {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  }

  // Sync button state with initial attribute restored in <head>
  applyTheme(root.getAttribute('data-theme') || 'dark', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- Mobile Navigation Menu ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var primaryNav = document.getElementById('primaryNav');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  function setMenuOpen(open) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    primaryNav.classList.toggle('open', open);
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = primaryNav.classList.contains('open');
      setMenuOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        primaryNav.classList.contains('open') &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120 && primaryNav.classList.contains('open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- Scroll Progress, Header Shadow & Back-to-Top ---------- */
  var header = document.getElementById('siteHeader');
  var scrollProgress = document.getElementById('scrollProgress');
  var backToTop = document.getElementById('backToTop');
  var progressRingFill = document.getElementById('progressRingFill');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  if (progressRingFill) {
    progressRingFill.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    progressRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
  }

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute('data-section') === id;
      link.classList.toggle('active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollUI() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    var docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (header) {
      header.classList.toggle('scrolled', scrollTop > 16);
    }

    if (scrollProgress) {
      scrollProgress.style.width = (ratio * 100).toFixed(2) + '%';
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollTop > 360);
    }

    if (progressRingFill) {
      progressRingFill.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE - ratio * RING_CIRCUMFERENCE
      );
    }

    // Active section highlight (scroll-spy)
    var offset = scrollTop + 140;
    var currentId = sections.length ? sections[0].id : 'home';

    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= offset) {
        currentId = sections[i].id;
      }
    }

    // Ensure final section activates when scrolled to the bottom
    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40 && sections.length) {
      currentId = sections[sections.length - 1].id;
    }

    setActiveNav(currentId);
  }

  var scrollTicking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(function () {
          updateScrollUI();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Scroll Reveal Animations ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Resume Viewer Height Controls ---------- */
  var viewerButtons = Array.prototype.slice.call(document.querySelectorAll('.viewer-btn'));
  var resumeFrameWrap = document.getElementById('resumeFrameWrap');

  if (resumeFrameWrap && viewerButtons.length) {
    viewerButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-height') || 'standard';
        resumeFrameWrap.classList.remove('height-compact', 'height-standard', 'height-tall');
        resumeFrameWrap.classList.add('height-' + mode);

        viewerButtons.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
      });
    });
  }

  /* ---------- Copy Email Helper ---------- */
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    var copyTextEl = copyEmailBtn.querySelector('.copy-text');
    var resetTimer = null;

    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-copy') || 'nadana3124@gmail.com';

      function showCopied() {
        copyEmailBtn.classList.add('copied');
        if (copyTextEl) copyTextEl.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyEmailBtn.classList.remove('copied');
          if (copyTextEl) copyTextEl.textContent = 'Copy';
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          fallbackCopy(email, showCopied);
        });
      } else {
        fallbackCopy(email, showCopied);
      }
    });
  }

  function fallbackCopy(text, onSuccess) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (err) {
      // Ignore copy failure silently
    }
    document.body.removeChild(textarea);
  }

  /* ---------- Contact Form (Honest mailto: Handoff) ---------- */
  var contactForm = document.getElementById('contactForm');
  var nameInput = document.getElementById('senderName');
  var emailInput = document.getElementById('senderEmail');
  var subjectInput = document.getElementById('messageSubject');
  var messageInput = document.getElementById('messageBody');
  var formStatus = document.getElementById('formStatus');

  var errorEls = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    subject: document.getElementById('subjectError'),
    message: document.getElementById('messageError')
  };

  function setFieldError(input, key, message) {
    if (errorEls[key]) errorEls[key].textContent = message;
    if (input) input.classList.toggle('invalid', Boolean(message));
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  if (contactForm) {
    [
      { input: nameInput, key: 'name' },
      { input: emailInput, key: 'email' },
      { input: subjectInput, key: 'subject' },
      { input: messageInput, key: 'message' }
    ].forEach(function (pair) {
      if (pair.input) {
        pair.input.addEventListener('input', function () {
          setFieldError(pair.input, pair.key, '');
          if (formStatus) {
            formStatus.textContent = '';
            formStatus.classList.remove('success');
          }
        });
      }
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = nameInput ? nameInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var subject = subjectInput ? subjectInput.value.trim() : '';
      var message = messageInput ? messageInput.value.trim() : '';

      var valid = true;

      if (!name) {
        setFieldError(nameInput, 'name', 'Please enter your name.');
        valid = false;
      } else {
        setFieldError(nameInput, 'name', '');
      }

      if (!email || !isValidEmail(email)) {
        setFieldError(emailInput, 'email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(emailInput, 'email', '');
      }

      if (!subject) {
        setFieldError(subjectInput, 'subject', 'Please enter a subject.');
        valid = false;
      } else {
        setFieldError(subjectInput, 'subject', '');
      }

      if (!message || message.length < 5) {
        setFieldError(messageInput, 'message', 'Please write a short message.');
        valid = false;
      } else {
        setFieldError(messageInput, 'message', '');
      }

      if (!valid) {
        if (formStatus) {
          formStatus.textContent = 'Please fix the highlighted fields above.';
          formStatus.classList.remove('success');
        }
        return;
      }

      var bodyLines = [
        'Hello Nadanapriyadharshini,',
        '',
        message,
        '',
        '---',
        'From: ' + name,
        'Email: ' + email
      ].join('\n');

      var mailtoHref =
        'mailto:nadana3124@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(bodyLines);

      if (formStatus) {
        formStatus.textContent =
          'Opening your email app with your message pre-filled. Please click Send there to deliver it.';
        formStatus.classList.add('success');
      }

      // Open default email client
      window.location.href = mailtoHref;
    });
  }

  /* ---------- Footer Year ---------- */
  var yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
