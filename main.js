const header = document.querySelector('header');
const menuButton = document.querySelector('#toggle');
const links = [...document.querySelectorAll('nav a')];
const sections = [...document.querySelectorAll('main > section[id],footer')];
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
if (hero) {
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
}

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
    if (link.hash === '#' + sections[index]?.id) link.setAttribute('aria-current','location');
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

const models = [...document.querySelectorAll('#solutions details')];
const model = models[Number(params.get('model'))];
if (model) model.open = true;
languages.forEach(link => link.addEventListener('click', event => {
  if (link.hasAttribute('aria-current')) {
    event.preventDefault();
    return;
  }
  const url = new URL(link.href);
  url.search = '';
  url.hash = sections[currentSection]?.id || '';
  if (slideIndex) url.searchParams.set('slide',slideIndex);
  const active = models.findIndex(item => item.open);
  if (active > 0) url.searchParams.set('model',active);
  if (phase > 0) url.searchParams.set('phase',phase);
  if (calculator) {
    url.searchParams.set('demand', demand.value);
    url.searchParams.set('stored', stored.value);
  }
  questions.forEach((item,i)=>{if (item.open) url.searchParams.append('q',i)});
  link.href = url;
}));

const questions = [...document.querySelectorAll('#faq details')];
questions.forEach((item,i) => {item.open = params.getAll('q').includes(String(i))});
const cycle = document.querySelector('#cycle');
let phase = 0;
if (cycle) {
  const buttons = [...cycle.querySelectorAll('button')];
  function selectPhase(index) {
    phase = index;
    cycle.dataset.phase = index;
    buttons.forEach((button,i) => {
      button.setAttribute('aria-pressed',String(i === index));
      document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => selectPhase(i)));
  const initial = Number(params.get('phase'));
  if (buttons[initial]) selectPhase(initial);
}

const calculator = document.querySelector('.calculator');
const demand = document.querySelector('#demand');
const stored = document.querySelector('#stored');
if (calculator) {
  function calculate() {
    for (const field of [demand,stored]) {
      const text = field.value + ' kWh';
      field.setAttribute('aria-valuetext', text);
      field.labels[0].querySelector('span').textContent = text;
    }
    calculator.querySelector('output').value = Math.max(0,demand.valueAsNumber - stored.valueAsNumber) + ' kWh';
  }
  for (const field of [demand,stored]) {
    if (params.has(field.id)) field.value = params.get(field.id);
    field.addEventListener('input',calculate);
  }
  calculate();
}

const dialog = document.querySelector('dialog');
if (dialog) {
  document.querySelectorAll('.photos button').forEach(button => {
    button.addEventListener('click', () => {
      const photo = button.querySelector('img');
      dialog.querySelector('img').src = photo.src;
      dialog.querySelector('p').textContent = photo.alt;
      dialog.showModal();
    });
  });
  dialog.addEventListener('click',event => {
    if (event.target === dialog) dialog.close();
  });
}
