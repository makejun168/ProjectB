const slides = document.querySelectorAll('.backdrop');
const caption = document.querySelector('#caption');
const dots = document.querySelector('.dots');
const dialog = document.querySelector('dialog');
const player = dialog.querySelector('iframe');
const play = document.querySelector('.play');
let current = 0;

function showSlide(index) {
  slides[current].hidden = true;
  dots.children[current].removeAttribute('aria-current');
  current = (index + slides.length) % slides.length;
  slides[current].hidden = false;
  dots.children[current].setAttribute('aria-current', 'true');
  play.hidden = slides[current].id !== 'movie-slide';
  caption.textContent = slides[current].dataset.label;
}

slides.forEach((slide, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', slide.dataset.label);
  dot.addEventListener('click', () => showSlide(index));
  dots.append(dot);
});
showSlide(0);

const [previous, next] = document.querySelectorAll('.controls > button');
previous.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current + 1));

function openVideo() {
  dialog.showModal();
  player.src = 'https://v.qq.com/txp/iframe/player.html?vid=g33448b0w0c&auto=1';
}
play.addEventListener('click', openVideo);
document.querySelector('.watch').addEventListener('click', openVideo);
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => player.removeAttribute('src'));
