(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const current = document.querySelector('#current');
  const progress = document.querySelector('#progress');
  let index = 0;
  const mobile = matchMedia('(max-width: 900px)');

  function show(next) {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
      slide.inert = !mobile.matches && i !== index;
      const video = slide.querySelector('video');
      if (video && slide.inert) video.pause();
      else if (video) video.play().catch(() => {});
    });
    current.textContent = String(index + 1).padStart(2, '0');
    progress.style.width = `${(index + 1) * 10}%`;
  }
  document.querySelector('.prev').addEventListener('click', () => show(index - 1));
  document.querySelector('.next').addEventListener('click', () => show(index + 1));
  document.addEventListener('keydown', event => {
    if (modal.open) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (event.key.toLowerCase() === 'h') window.location.href = '../';
    if (mobile.matches) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
  });
  mobile.addEventListener('change', () => show(index));
  show(0);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counters = [...document.querySelectorAll('.hero-stats strong')].map(element => ({
      node: element.firstChild,
      value: Number(element.firstChild.nodeValue),
    }));
    const start = performance.now();
    function count(now) {
      const fraction = Math.min(1, Math.max(0, (now - start) / 1250));
      for (const { node, value } of counters) {
        node.nodeValue = (value * (1 - (1 - fraction) ** 3)).toFixed(2);
      }
      if (fraction < 1) requestAnimationFrame(count);
    }
    count(start);
  }

  function select(buttons, selected) {
    for (const item of buttons) {
      item.classList.toggle('active', item === selected);
      item.setAttribute('aria-pressed', String(item === selected));
    }
  }

  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  const architectureCompare = document.querySelector('.architecture-compare');
  modeButtons.forEach(button => button.addEventListener('click', () => {
    select(modeButtons, button);
    architectureCompare.dataset.selectedMode = button.dataset.mode;
  }));

  const fleetButtons = [...document.querySelectorAll('[data-fleet]')];
  const fleetChart = document.querySelector('.fleet-chart');
  fleetButtons.forEach(button => button.addEventListener('click', () => {
    select(fleetButtons, button);
    fleetChart.dataset.selectedFleet = button.dataset.fleet;
  }));

  const modal = document.querySelector('.modal');
  const modalImage = modal.querySelector('img');
  const closeButton = modal.querySelector('.modal-close');

  function openModal(button) {

    modalImage.src = button.dataset.full;
    modalImage.alt = button.querySelector('img').alt;
    modal.showModal();
    closeButton.focus();
  }
  modal.addEventListener('close', () => modalImage.removeAttribute('src'));
  document.querySelectorAll('.gallery-item').forEach(button => button.addEventListener('click', () => openModal(button)));
  closeButton.addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
})();
