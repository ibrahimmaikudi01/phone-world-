/* =========================================================
   PHONEWORLD NIGERIA — SCRIPT.JS
   Plain vanilla JS, no frameworks, no build step.
   Every feature checks the element exists before running,
   so this single file can be safely linked from every page.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. MOBILE NAV TOGGLE ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks  = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // close the mobile menu after a link is tapped
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  /* ---------- 2. DARK MODE TOGGLE ----------
     Theme lives only in memory (the <html> data-theme attribute)
     for the current visit. If you want the choice to survive a
     page reload once this site is live on your own hosting, you
     can swap the two TODO lines below for localStorage calls. */
  var themeToggle = document.querySelector('.theme-toggle');
  var root = document.documentElement;

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var isDark = root.getAttribute('data-theme') === 'dark';
      root.setAttribute('data-theme', isDark ? 'light' : 'dark');
      // TODO (optional, once deployed): localStorage.setItem('pw-theme', isDark ? 'light' : 'dark');
    });
  }
  // TODO (optional, once deployed): read localStorage.getItem('pw-theme') here and apply it on load.

  /* ---------- 3. SCROLL REVEAL ANIMATIONS ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // fallback: just show everything if IntersectionObserver isn't supported
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 4. TICKER DUPLICATION ----------
     The ticker scrolls from 0% to -50% of its own width, so we
     duplicate its content once to create a seamless, endless loop. */
  var tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    tickerTrack.innerHTML += tickerTrack.innerHTML;
  }

  /* ---------- 5. PRODUCT FILTER + SEARCH (products.html) ---------- */
  var filterPills = document.querySelectorAll('.filter-pill');
  var searchInput = document.querySelector('.search-box input');
  var productCards = document.querySelectorAll('.product-card');
  var noResults = document.querySelector('.no-results');
  var activeCategory = 'all';

  function applyFilters() {
    if (!productCards.length) return;
    var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var visibleCount = 0;

    productCards.forEach(function (card) {
      var category = card.getAttribute('data-category');
      var name = card.getAttribute('data-name').toLowerCase();
      var matchesCategory = activeCategory === 'all' || category === activeCategory;
      var matchesSearch = name.indexOf(query) !== -1;
      var visible = matchesCategory && matchesSearch;

      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });

    if (noResults) {
      noResults.classList.toggle('show', visibleCount === 0);
    }
  }

  if (filterPills.length) {
    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        filterPills.forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');
        activeCategory = pill.getAttribute('data-filter');
        applyFilters();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  /* ---------- 6. TESTIMONIAL CAROUSEL (index.html) ---------- */
  var slidesWrap = document.querySelector('.review-slides');
  var slides = document.querySelectorAll('.review-slide');
  var dots = document.querySelectorAll('.review-dot');
  var prevBtn = document.querySelector('.review-arrow.prev');
  var nextBtn = document.querySelector('.review-arrow.next');
  var current = 0;
  var autoTimer;

  function goToSlide(index) {
    if (!slidesWrap || !slides.length) return;
    current = (index + slides.length) % slides.length;
    slidesWrap.style.transform = 'translateX(-' + (current * 100) + '%)';
    dots.forEach(function (dot, i) { dot.classList.toggle('active', i === current); });
  }

  function startAutoPlay() {
    clearInterval(autoTimer);
    autoTimer = setInterval(function () { goToSlide(current + 1); }, 6000);
  }

  if (slidesWrap && slides.length) {
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goToSlide(i); startAutoPlay(); });
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(current - 1); startAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(current + 1); startAutoPlay(); });
    startAutoPlay();
  }

  /* ---------- 7. NEWSLETTER FORM (index.html) ---------- */
  var newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailInput = newsletterForm.querySelector('input[type="email"]');
      var msg = newsletterForm.parentElement.querySelector('.form-msg');
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailInput.value || !emailPattern.test(emailInput.value)) {
        if (msg) { msg.textContent = 'Please enter a valid email address.'; msg.className = 'form-msg error'; }
        return;
      }

      // No backend is connected yet — this just confirms the click for now.
      // Hook this up to your email provider (e.g. Mailchimp, Brevo) when ready.
      if (msg) { msg.textContent = 'Thanks for subscribing! Watch out for our best deals.'; msg.className = 'form-msg success'; }
      newsletterForm.reset();
    });
  }

  /* ---------- 8. CONTACT FORM VALIDATION (contact.html) ---------- */
  var contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var isValid = true;
      var fields = contactForm.querySelectorAll('[data-required]');

      fields.forEach(function (field) {
        var group = field.closest('.form-group');
        var filled = field.value.trim() !== '';
        var validEmail = true;

        if (field.type === 'email' && filled) {
          validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        }

        if (!filled || !validEmail) {
          group.classList.add('invalid');
          isValid = false;
        } else {
          group.classList.remove('invalid');
        }
      });

      var msg = contactForm.querySelector('.form-msg');
      if (isValid) {
        // No backend is connected yet, so the message isn't actually sent anywhere.
        // To make this live, connect the form to a service like Formspree or your own server,
        // then send `new FormData(contactForm)` to it inside this block.
        if (msg) { msg.textContent = "Message ready to send! Connect this form to your email service to go live, or just WhatsApp us instead."; msg.className = 'form-msg success'; }
        contactForm.reset();
      } else if (msg) {
        msg.textContent = 'Please fill in the highlighted fields correctly.';
        msg.className = 'form-msg error';
      }
    });
  }

  /* ---------- 9. FOOTER YEAR ---------- */
  var yearEl = document.querySelector('.current-year');
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

});
