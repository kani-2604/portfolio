// Lets CSS hide elements for animation only when JavaScript is running
document.documentElement.classList.add('js');

// ===== Mobile menu =====
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ===== Active link highlighting and back-to-top button =====
const sections = document.querySelectorAll('main section');
function onScroll() {
  let current = 'home';
  sections.forEach(s => { if (s.getBoundingClientRect().top <= 150) current = s.id; });
  // the last section may be too short to reach the top
  if (innerHeight + scrollY >= document.body.scrollHeight - 5) current = 'contact';
  menu.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
  document.querySelector('.to-top').classList.toggle('show', scrollY > 500);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Scroll reveal =====
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ===== Typing effect (edit the phrases here) =====
const phrases = ['Power BI Developer', 'SQL & Python Enthusiast'];
const typed = document.getElementById('typed');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let p = 0, i = phrases[0].length, deleting = true;
  (function type() {
    i += deleting ? -1 : 1;
    typed.textContent = phrases[p].slice(0, i);
    let delay = deleting ? 40 : 90;
    if (!deleting && i === phrases[p].length) { deleting = true; delay = 1600; }
    else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; }
    setTimeout(type, delay);
  })();
}

// ===== Contact form validation and sending =====
const form = document.getElementById('contact-form');
const statusText = document.getElementById('status');
function validate(field) {
  let message = '';
  if (!field.value.trim()) message = 'This field is required.';
  else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) message = 'Enter a valid email.';
  field.setAttribute('aria-invalid', Boolean(message));
  document.getElementById(field.id + '-error').textContent = message;
  return !message;
}
const fields = [...form.querySelectorAll('input:not([type=hidden]), textarea')];
fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validate(f); }));

form.addEventListener('submit', async e => {
  e.preventDefault();
  const invalid = fields.filter(f => !validate(f));
  if (invalid.length) { invalid[0].focus(); return; }
  statusText.textContent = 'Sending...';
  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    });
    if (!response.ok) throw new Error();
    form.reset();
    statusText.textContent = 'Thank you! Your message was sent.';
  } catch {
    statusText.textContent = 'Could not send. Please email kanielango22@gmail.com directly.';
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

// ===== Cards appear one after another =====
document.querySelectorAll('.grid, .stats').forEach(group => {
  [...group.children].forEach((card, i) => {
    card.classList.add('stagger');
    card.style.setProperty('--delay', (i % 3) * 0.15 + 's');
  });
});
const cardObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const card = entry.target;
    card.classList.add('in');
    cardObserver.unobserve(card);
    // remove the animation classes afterwards so hover stays quick
    setTimeout(() => card.classList.remove('stagger', 'in'), 1200);
  });
});
document.querySelectorAll('.stagger').forEach(c => cardObserver.observe(c));

// ===== Numbers count up =====
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    countObserver.unobserve(target);
    const end = Number(target.dataset.count);
    const decimals = target.dataset.count.includes('.') ? 1 : 0;
    const start = performance.now();
    requestAnimationFrame(function step(now) {
      const t = Math.min(Math.max((now - start) / 1500, 0), 1);
      target.textContent = (end * t).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    });
  });
});
document.querySelectorAll('[data-count]').forEach(n => countObserver.observe(n));

// ===== Scroll progress bar =====
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector('.progress').style.transform = `scaleX(${scrollY / max})`;
}, { passive: true });
