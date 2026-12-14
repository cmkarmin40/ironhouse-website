// ============================================
// IRON HOUSE GYM - Main JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // --- Header scroll effect ---
  const header = document.querySelector('.header');
  const scrollThreshold = 50;

  function updateHeader() {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // --- Mobile menu toggle ---
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Back to top button ---
  const backToTop = document.querySelector('.back-to-top');

  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Scroll fade-in animations ---
  const fadeElements = document.querySelectorAll('.fade-in');

  if (fadeElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    fadeElements.forEach(el => observer.observe(el));
  }

  // --- Active nav link highlighting ---
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length > 0 && navItems.length > 0) {
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        if (window.scrollY >= sectionTop) {
          current = section.getAttribute('id');
        }
      });

      navItems.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
          link.classList.add('active');
        }
      });
    }, { passive: true });
  }

  // --- Contact form handling ---
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'SENDING...';
      submitBtn.disabled = true;

      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          submitBtn.textContent = 'MESSAGE SENT!';
          submitBtn.style.background = '#27ae60';

          // Fire conversion events
          if (typeof fbq !== 'undefined') fbq('track', 'Contact');
          if (typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
              'send_to': 'AW-18128746695/KKyeCOXX7qQcEMfxusRD',
              'value': 1.0,
              'currency': 'USD'
            });
          }

          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
            contactForm.reset();
          }, 3000);
        } else {
          submitBtn.textContent = 'ERROR — TRY AGAIN';
          submitBtn.style.background = '#c0392b';
          submitBtn.disabled = false;
          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
          }, 3000);
        }
      } catch (err) {
        submitBtn.textContent = 'ERROR — TRY AGAIN';
        submitBtn.style.background = '#c0392b';
        submitBtn.disabled = false;
        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
        }, 3000);
      }
    });
  }

  // --- 3 Day Pass Popup ---
  const passModal = document.getElementById('pass-modal');
  const modalClose = document.getElementById('modal-close');
  const openPassBtn = document.getElementById('open-pass-modal');
  const passForm = document.getElementById('pass-form');

  // Persist UTM source on page load so the pass form can attribute the visit
  // even when the modal opens later in the session.
  try {
    const params = new URLSearchParams(location.search);
    const src = params.get('utm_source') || params.get('utm_medium') || sessionStorage.getItem('ih_source') || 'direct';
    const campaign = params.get('utm_campaign') || '';
    const stored = campaign ? `${src} / ${campaign}` : src;
    sessionStorage.setItem('ih_source', stored);
    const srcField = document.getElementById('pass-source');
    if (srcField) srcField.value = stored;
  } catch (e) {}

  // Persist utm_content (ad-level attribution) separately. Mirrors the
  // source pattern so it survives the 5-second modal delay and the modal
  // being opened later in the same session. Empty when absent — don't
  // write "undefined" into the submission.
  try {
    const params = new URLSearchParams(location.search);
    const content = params.get('utm_content') || sessionStorage.getItem('ih_utm_content') || '';
    if (content) sessionStorage.setItem('ih_utm_content', content);
    const contentField = document.getElementById('pass-utm-content');
    if (contentField) contentField.value = content;
  } catch (e) {}

  function openModal(via) {
    passModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    const openedVia = document.getElementById('pass-opened-via');
    if (openedVia) openedVia.value = via === 'auto' ? 'auto' : 'click';
  }

  function closeModal() {
    passModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Auto-show popup after 5 seconds (only once per session)
  if (passModal && !sessionStorage.getItem('passModalShown')) {
    setTimeout(() => {
      openModal('auto');
      sessionStorage.setItem('passModalShown', 'true');
    }, 5000);
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  // Close on overlay click (not modal content)
  if (passModal) {
    passModal.addEventListener('click', (e) => {
      if (e.target === passModal) closeModal();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && passModal.classList.contains('active')) closeModal();
    });
  }

  // Open modal from banner button
  if (openPassBtn) {
    openPassBtn.addEventListener('click', () => openModal('click'));
  }

  // Open modal from any element with data-open-pass
  document.querySelectorAll('[data-open-pass]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('click');
    });
  });

  // Ensure source + utm_content are fresh at submit time (in case UTMs were
  // only seen on a different page in the same session).
  if (passForm) {
    passForm.addEventListener('submit', () => {
      try {
        const srcField = document.getElementById('pass-source');
        const stored = sessionStorage.getItem('ih_source');
        if (srcField && stored) srcField.value = stored;
      } catch (e) {}
      try {
        const contentField = document.getElementById('pass-utm-content');
        const storedContent = sessionStorage.getItem('ih_utm_content');
        if (contentField && storedContent) contentField.value = storedContent;
      } catch (e) {}
    }, { capture: true });
  }

  // Pass form submission via Formspree
  if (passForm) {
    passForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = passForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'SENDING...';
      submitBtn.disabled = true;

      try {
        const fd = new FormData(passForm);
        // Explicit yes/no so downstream (SMS service) can distinguish
        // "declined consent" from "field absent". An unchecked checkbox
        // is otherwise omitted from FormData entirely.
        const consentBox = document.getElementById('pass-sms-consent');
        fd.set('sms_consent', consentBox && consentBox.checked ? 'yes' : 'no');

        const res = await fetch(passForm.action, {
          method: 'POST',
          body: fd,
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          submitBtn.textContent = 'DOWNLOADING YOUR PASS!';
          submitBtn.style.background = '#27ae60';

          // Fire conversion events
          if (typeof fbq !== 'undefined') fbq('track', 'Lead');
          if (typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
              'send_to': 'AW-18128746695/KKyeCOXX7qQcEMfxusRD',
              'value': 1.0,
              'currency': 'USD'
            });
          }

          // Auto-download the 3-Day Pass PDF
          const link = document.createElement('a');
          link.href = 'images/3-day-pass.pdf';
          link.download = 'Iron_House_3_Day_Pass.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setTimeout(() => {
            closeModal();
            passForm.reset();
            submitBtn.textContent = 'Claim';
            submitBtn.style.background = '';
            submitBtn.disabled = false;
          }, 3000);
        } else {
          submitBtn.textContent = 'ERROR — TRY AGAIN';
          submitBtn.style.background = '#c0392b';
          submitBtn.disabled = false;
          setTimeout(() => {
            submitBtn.textContent = 'Claim';
            submitBtn.style.background = '';
          }, 3000);
        }
      } catch (err) {
        submitBtn.textContent = 'ERROR — TRY AGAIN';
        submitBtn.style.background = '#c0392b';
        submitBtn.disabled = false;
        setTimeout(() => {
          submitBtn.textContent = 'Claim';
          submitBtn.style.background = '';
        }, 3000);
      }
    });
  }

  // --- Trainer consult pre-fill ---
  const trainerEmails = {
    'Daniel Lott': 'Wmlott@gmail.com',
    'AmberLynn': 'tamber548@gmail.com',
    'Priscilla': 'priscillatamborini@gmail.com',
    'Stella': 'Luzabinuman@hotmail.com',
    'Andrew Clayton': 'andrew@firstcalledstrength.com'
  };

  const interestSelect = document.getElementById('interest');
  const trainerSelectGroup = document.getElementById('trainer-select-group');
  const trainerSelect = document.getElementById('trainer-select');

  // Show/hide trainer dropdown when interest changes
  if (interestSelect && trainerSelectGroup) {
    interestSelect.addEventListener('change', () => {
      if (interestSelect.value === 'personal-training') {
        trainerSelectGroup.style.display = '';
      } else {
        trainerSelectGroup.style.display = 'none';
        if (trainerSelect) trainerSelect.value = '';
        // Clear trainer hidden fields when switching away from PT
        const tf = document.getElementById('trainer-field');
        const tc = document.getElementById('trainer-cc');
        if (tf) tf.value = '';
        if (tc) tc.value = '';
      }
    });
  }

  // Sync trainer dropdown selection to hidden fields
  if (trainerSelect) {
    trainerSelect.addEventListener('change', () => {
      const trainer = trainerSelect.value;
      const trainerField = document.getElementById('trainer-field');
      const trainerCc = document.getElementById('trainer-cc');
      const subject = document.querySelector('input[name="_subject"]');

      if (trainerField) trainerField.value = trainer;
      if (trainerCc) trainerCc.value = trainer ? (trainerEmails[trainer] || '') : '';
      if (subject && trainer) subject.value = `Trainer Consult Request — ${trainer}`;
      else if (subject && !trainer) subject.value = 'New Contact Form - Iron House Gym';
    });
  }

  // Trainer card "Book a Free Consult" buttons → pre-fill dedicated trainer contact form
  document.querySelectorAll('[data-trainer]').forEach(link => {
    link.addEventListener('click', () => {
      const trainer = link.getAttribute('data-trainer');
      const trainerSel = document.getElementById('th-trainer');
      const message = document.getElementById('th-message');
      const subject = document.getElementById('th-subject');
      const cc = document.getElementById('th-cc');
      if (trainerSel) trainerSel.value = trainer;
      if (message && !message.value) message.value = `I'd like to book a free consult with ${trainer}.`;
      if (subject) subject.value = `Trainer Consult Request — ${trainer}`;
      if (cc) cc.value = trainerEmails[trainer] || '';
    });
  });

  // Trainer contact form: keep _cc synced when user picks a trainer directly
  const thTrainerSelect = document.getElementById('th-trainer');
  if (thTrainerSelect) {
    thTrainerSelect.addEventListener('change', () => {
      const trainer = thTrainerSelect.value;
      const subject = document.getElementById('th-subject');
      const cc = document.getElementById('th-cc');
      if (cc) cc.value = trainer ? (trainerEmails[trainer] || '') : '';
      if (subject) subject.value = trainer
        ? `Trainer Consult Request — ${trainer}`
        : 'New Trainer Consult Request - Iron House Gym';
    });
  }

  // --- EverClimb form: safety guard if Formspree endpoint hasn't been set yet ---
  const ecForm = document.getElementById('everclimb-form');
  if (ecForm && ecForm.action.includes('REPLACE_WITH_EVERCLIMB_ENDPOINT')) {
    ecForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert("Consult form is being set up. Please email EverClimbFitness@gmail.com or call Iron House at (904) 329-1040 to book. We'll respond within 24 hours.");
    });
  }

  // --- EverClimb per-coach cc: EverClimb always gets it, coach is added on top ---
  const EC_BASE_CC = 'EverClimbFitness@gmail.com';
  const ecTrainerEmails = {
    'Amber Shields': 'Coach@movewithsila.com'
  };

  function syncEcCc(trainer) {
    const cc = document.getElementById('ec-cc');
    if (!cc) return;
    const coach = trainer ? (ecTrainerEmails[trainer] || '') : '';
    cc.value = coach ? EC_BASE_CC + ',' + coach : EC_BASE_CC;
  }

  const ecTrainerSelect = document.getElementById('ec-trainer');
  if (ecTrainerSelect) {
    ecTrainerSelect.addEventListener('change', () => syncEcCc(ecTrainerSelect.value));
  }

  // --- EverClimb trainer buttons: pre-fill EverClimb form ---
  document.querySelectorAll('[data-ec-trainer]').forEach(link => {
    link.addEventListener('click', () => {
      const trainer = link.getAttribute('data-ec-trainer');
      const trainerSel = document.getElementById('ec-trainer');
      const message = document.getElementById('ec-message');
      const subject = document.getElementById('ec-subject');
      if (trainerSel) trainerSel.value = trainer;
      if (message && !message.value) message.value = `I'd like to book a free consult with ${trainer}.`;
      if (subject) subject.value = `EverClimb Consult Request — ${trainer}`;
      syncEcCc(trainer);
    });
  });

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = 80; // header height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
