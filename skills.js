const topics = Array.from(document.querySelectorAll('[data-topic]'));
const links = document.querySelectorAll('.practice nav a');

function openTopic() {
  const topic = topics.find(item => item.dataset.topic === location.hash.slice(1)) || topics[0];
  topics.forEach(item => {
    item.hidden = item !== topic;
  });
  links.forEach(link => {
    if (link.hash === '#' + topic.dataset.topic) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  const title = topic.querySelector('h1');
  document.title = title.textContent + ' · 前端作品集';
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  showVisualization(topic);
  if (topic.dataset.topic === 'tables') openPlayerGrid(topic);
}

window.addEventListener('hashchange', openTopic);
openTopic();

function setupScene(panel) {
  const viewport = panel.querySelector('.viewport');
  const model = panel.querySelector('.model');
  const spacing = panel.querySelector('input');
  let pitch = 54;
  let yaw = -30;
  let drag;

  function renderScene() {
    pitch = Math.max(20, Math.min(75, pitch));
    model.style.transform = 'rotateX(' + pitch + 'deg) rotateZ(' + yaw + 'deg)';
    model.style.setProperty('--spacing', spacing.value + 'px');
  }

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    viewport.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch, yaw };
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    yaw = drag.yaw + (event.clientX - drag.x) * 0.6;
    pitch = drag.pitch - (event.clientY - drag.y) * 0.4;
    renderScene();
  });
  viewport.addEventListener('lostpointercapture', () => { drag = null; });
  viewport.addEventListener('keydown', event => {
    const steps = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
    if (!steps[event.key]) return;
    event.preventDefault();
    const [turn, tilt] = steps[event.key];
    yaw += turn;
    pitch += tilt;
    renderScene();
  });
  spacing.addEventListener('input', renderScene);
  panel.querySelector('button').addEventListener('click', () => {
    yaw = -30;
    pitch = 54;
    spacing.value = spacing.defaultValue;
    renderScene();
  });
  renderScene();
}

setupScene(document.querySelector('[data-topic="scene"] .lab'));
