const title = document.querySelector('.hero h1');
if (title) title.classList.add('hero-title');

const serif = title ? title.querySelector('.serif') : null;
if (serif) {
  const text = serif.textContent.trim();
  serif.textContent = '';
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'ht-letter';
    span.style.setProperty('--i', i);
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    serif.appendChild(span);
  });
}

const curtain = document.createElement('div');
curtain.className = 'page-curtain';
document.body.appendChild(curtain);
const hideCurtain = () => curtain.classList.add('is-hidden');
const showCurtain = () => curtain.classList.remove('is-hidden');
requestAnimationFrame(() => requestAnimationFrame(hideCurtain));
window.addEventListener('pageshow', (event) => {
  if (event.persisted) hideCurtain();
});
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const href = link.getAttribute('href');
  if (!/^(index|recipes)\.html(#.*)?$/.test(href)) return;
  event.preventDefault();
  showCurtain();
  setTimeout(() => {
    window.location.href = href;
  }, 380);
});

const ipButton = document.getElementById('ip');
if (ipButton) {
  const label = ipButton.querySelector('.ip-copy');
  ipButton.addEventListener('click', async () => {
    const ip = ipButton.dataset.ip;
    try {
      await navigator.clipboard.writeText(ip);
      label.textContent = 'скопировано';
    } catch {
      label.textContent = ip;
    }
    setTimeout(() => {
      label.textContent = 'копировать';
    }, 1600);
  });
}

const statusEl = document.getElementById('status');
const statusText = document.getElementById('status-text');
const playersEl = document.getElementById('players');

async function refreshStatus() {
  try {
    const res = await fetch('https://api.mcstatus.io/v2/status/java/game1.solidhost.pro:29044', { cache: 'no-store' });
    const data = await res.json();
    const online = !!data.online;
    if (playersEl) {
      playersEl.textContent = online && data.players ? data.players.online + ' / ' + data.players.max : '—';
    }
    if (statusText) statusText.textContent = online ? 'онлайн' : 'офлайн';
    if (statusEl) statusEl.classList.toggle('is-offline', !online);
  } catch (error) {
    if (statusText) statusText.textContent = 'офлайн';
    if (statusEl) statusEl.classList.add('is-offline');
  }
}
refreshStatus();
setInterval(refreshStatus, 30000);

const heroRest = [...document.querySelectorAll('.hero .kicker, .hero .lead, .hero .cta-row')];
heroRest.forEach((el) => el.classList.add('reveal'));

const panel = document.querySelector('.panel');
if (panel) {
  panel.classList.add('reveal');
  panel.style.transitionDelay = '440ms';
}

const groups = ['.cards', '.steps', '.rules', '.faq', '.recipe-grid'];
const scrollItems = [];
groups.forEach((sel) => {
  const container = document.querySelector(sel);
  if (!container) return;
  [...container.children].forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 6) * 70 + 'ms';
    scrollItems.push(el);
  });
});
document.querySelectorAll('.section-head').forEach((el) => {
  el.classList.add('reveal');
  scrollItems.push(el);
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
);

let started = false;
const start = () => {
  if (started) return;
  started = true;
  const letters = document.querySelectorAll('.ht-letter').length || 12;
  const last = 250 + Math.max(0, letters - 1) * 62;
  const fillAt = last + 800;
  const readyAt = fillAt + 600;
  setTimeout(() => {
    if (title) title.classList.add('is-fill');
  }, fillAt);
  setTimeout(() => {
    document.body.classList.add('is-ready');
    document.documentElement.classList.remove('intro');
    heroRest.forEach((el) => el.classList.add('is-in'));
    if (panel) panel.classList.add('is-in');
    scrollItems.forEach((el) => io.observe(el));
  }, readyAt);
};

if (document.readyState === 'complete') start();
else window.addEventListener('load', start);
