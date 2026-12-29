const header = document.querySelector('.site-header');
const sections = Array.from(header.querySelectorAll('nav a'), link => ({
  link,
  section: document.querySelector(link.hash)
}));

function updateNavigation() {
  const offset = header.offsetHeight + 48;
  let active = sections[0];
  for (const entry of sections) {
    if (entry.section.getBoundingClientRect().top <= offset) active = entry;
  }
  for (const entry of sections) {
    if (entry === active) entry.link.setAttribute('aria-current', 'location');
    else entry.link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover)');
for (const card of document.querySelectorAll('.profile-details a')) {
  card.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--tilt-x', (0.5 - y) * 8 + 'deg');
    card.style.setProperty('--tilt-y', (x - 0.5) * 10 + 'deg');
    card.style.setProperty('--light-x', x * 100 + '%');
    card.style.setProperty('--light-y', y * 100 + '%');
  });
}
