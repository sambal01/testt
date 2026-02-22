// Main interaction script for TechnologO landing page
// - Handles smooth scrolling for anchor links
// - Controls mobile navigation toggle
// - Adds simple inline form validation + feedback
// - Updates footer year dynamically

// Helper: smooth scroll to in-page anchors
function setupSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      // Close mobile nav when a link is clicked
      closeMobileNav();

      targetEl.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  });
}

// Mobile navigation toggle
function setupMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  if (!toggle || !navList) return;

  toggle.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

// Helper to close mobile nav (used by smooth scroll)
function closeMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  if (!toggle || !navList) return;

  navList.classList.remove('is-open');
  toggle.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
}

// Simple nav link active state based on scroll position
function setupActiveNavOnScroll() {
  const sections = document.querySelectorAll('main[id], section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  window.addEventListener('scroll', () => {
    let currentId = '';

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      // When section top is within a sensible viewport offset
      if (rect.top <= 120 && rect.bottom >= 140) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href === `#${currentId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  });
}

// Sign Up form – submits to signup.php and stores user in database
function setupSignupFormHandling() {
  const form = document.getElementById('signup');
  const messageEl = document.getElementById('signup-form-message');

  if (!form || !messageEl) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nameInput = form.querySelector('#signup-name');
    const emailInput = form.querySelector('#signup-email');
    const passwordInput = form.querySelector('#signup-password');

    if (!nameInput || !emailInput || !passwordInput) return;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!name || name.length < 2) {
      showFormMessage(messageEl, 'Please enter your full name (at least 2 characters).', false);
      nameInput.focus();
      return;
    }
    if (!email || !email.includes('@')) {
      showFormMessage(messageEl, 'Please enter a valid email address.', false);
      emailInput.focus();
      return;
    }
    if (!password || password.length < 6) {
      showFormMessage(messageEl, 'Password should be at least 6 characters long.', false);
      passwordInput.focus();
      return;
    }

    const formData = new FormData(form);
    try {
      const res = await fetch('signup.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (data.success) {
        showFormMessage(messageEl, data.message || 'Account created! You can now sign in.', true);
        form.reset();
      } else {
        showFormMessage(messageEl, data.message || 'Signup failed. Please try again.', false);
      }
    } catch (err) {
      showFormMessage(messageEl, 'Network error. Please check that the server is running.', false);
    }
  });
}

// Sign In form validation and feedback
function setupFormHandling() {
  const form = document.getElementById('signin');
  const messageEl = document.getElementById('form-message');

  if (!form || !messageEl) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const emailInput = form.querySelector('#email');
    const passwordInput = form.querySelector('#password');

    if (!emailInput || !passwordInput) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !email.includes('@')) {
      showFormMessage(messageEl, 'Please enter a valid email address.', false);
      emailInput.focus();
      return;
    }
    if (!password || password.length < 6) {
      showFormMessage(messageEl, 'Password should be at least 6 characters long.', false);
      passwordInput.focus();
      return;
    }

    const formData = new FormData(form);
    try {
      const res = await fetch('signin.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (data.success) {
        showFormMessage(messageEl, data.message || 'Welcome back to TechnologO.', true);
        setTimeout(() => form.reset(), 800);
      } else {
        showFormMessage(messageEl, data.message || 'Invalid email or password.', false);
      }
    } catch (err) {
      showFormMessage(messageEl, 'Network error. Please check that the server is running.', false);
    }
  });
}

// Display feedback below the form in a consistent style
function showFormMessage(element, text, isSuccess) {
  element.textContent = text;
  element.classList.toggle('form-message--success', isSuccess);
  element.classList.toggle('form-message--error', !isSuccess);
}

// Demo button – for now we just scroll to products to imply more content
function setupDemoButton() {
  const demoBtn = document.getElementById('watch-demo-btn');
  const productsSection = document.getElementById('products');

  if (!demoBtn || !productsSection) return;

  demoBtn.addEventListener('click', () => {
    productsSection.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  });
}

// Update footer year dynamically
function setCurrentYear() {
  const yearEl = document.getElementById('year');
  if (!yearEl) return;
  yearEl.textContent = String(new Date().getFullYear());
}

// Initialize all behaviors once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setupSmoothScroll();
  setupMobileNav();
  setupActiveNavOnScroll();
  setupSignupFormHandling();
  setupFormHandling();
  setupDemoButton();
  setCurrentYear();
});

