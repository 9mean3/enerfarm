const header = document.querySelector('header');
const menuButton = document.querySelector('#toggle');
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const languages = [...document.querySelectorAll('.languages a')];
const hero = document.querySelector('.hero');
const slides = document.querySelectorAll('.slide');
const scenes = document.querySelectorAll('.scenes img');
const meter = document.querySelector('.meter');
const params = new URLSearchParams(location.search);
let slideIndex = 0;
let currentSection;

function showSlide(index) {
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== slideIndex;
    scenes[i].classList.toggle('active', i === slideIndex);
  });
  meter.querySelector('b').textContent = String(slideIndex + 1).padStart(2, '0');
  meter.style.setProperty('--progress', (slideIndex + 1) * 100 / slides.length + '%');
}
showSlide([1, 2].includes(Number(params.get('slide'))) ? Number(params.get('slide')) : 0);
document.querySelector('#prev').onclick = () => showSlide(slideIndex - 1);
document.querySelector('#next').onclick = () => showSlide(slideIndex + 1);
hero.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(slideIndex - 1);
  if (event.key === 'ArrowRight') showSlide(slideIndex + 1);
});
let start;
hero.addEventListener('touchstart', e => { start = e.touches[0] }, {passive:true});
hero.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.6)) showSlide(slideIndex - Math.sign(dx));
  start = null;
});

function setMenu(open) {
  header.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.onclick = event => {
  const open = !header.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) links[0].focus();
};
document.addEventListener('click', e => {
  if (!header.contains(e.target) || e.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
});
function updateHeader() {
  header.classList.toggle('solid', scrollY > 40);
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = bottom && location.hash !== '#projects' ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .34);
  if (currentSection === index) return;
  currentSection = index;
  links.forEach((link,i) => {
    if (i === index) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', () => {
  if (innerWidth > 900) setMenu(false);
  updateHeader();
});
window.addEventListener('load', updateHeader);
window.addEventListener('hashchange', updateHeader);
updateHeader();

const models = [...document.querySelectorAll('details')];
const model = models[Number(params.get('model'))];
if (model) model.open = true;
languages.forEach(link => link.addEventListener('click', event => {
  if (link.hasAttribute('aria-current')) {
    event.preventDefault();
    return;
  }
  const url = new URL(link.href);
  url.hash = sections[currentSection]?.id || '';
  if (slideIndex) url.searchParams.set('slide',slideIndex);
  const active = models.findIndex(item => item.open);
  if (active > 0) url.searchParams.set('model',active);
  link.href = url;
}));
