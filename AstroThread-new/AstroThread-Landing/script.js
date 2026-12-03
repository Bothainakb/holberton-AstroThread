document.documentElement.classList.add('js');

const screens = [...document.querySelectorAll('.screen')];
const links = [...document.querySelectorAll('[data-link]')];

screens.forEach((s) => s.querySelectorAll('.anim').forEach((el, i) => el.style.setProperty('--i', i)));

if ('IntersectionObserver' in window) {
  // Fade in each screen once it comes into view
  const reveal = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in-view')),
    { threshold: 0.2 }
  );

  const current = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.toggle('active', a.dataset.link === e.target.id));
      }
    }),
    { rootMargin: '-45% 0px -45% 0px' }
  );

  screens.forEach((s) => {
    reveal.observe(s);
    current.observe(s);
  });
} else {
  screens.forEach((s) => s.classList.add('in-view'));
}

const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');

menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  menu.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Open menu');
}));
