(() => {
  const chapters = [...document.querySelectorAll('.chapter')];
  const navList = document.querySelector('.chapter-nav ol');
  const progress = document.querySelector('.reading-progress i');
  const hero = document.querySelector('.hero');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const links = chapters.map((chapter, index) => {
    const title = chapter.dataset.label || chapter.querySelector('h2')?.textContent.trim().replace(/\s+/g, ' ') || `Chapter ${index + 1}`;
    if (!chapter.id) chapter.id = `chapter-${String(index + 1).padStart(2, '0')}`;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${chapter.id}`;
    link.textContent = title;
    link.setAttribute('aria-label', `${String(index + 1).padStart(2, '0')} ${title}`);
    item.append(link);
    navList.append(item);
    return { chapter, item, link };
  });

  function markActive(chapter) {
    for (const entry of links) {
      const active = entry.chapter === chapter;
      entry.item.classList.toggle('active', active);
      if (active) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    }
  }

  let current;
  const clamp = value => Math.min(1, Math.max(0, value));
  let framePending = false;
  function updateScroll() {
    framePending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const active = scrollY >= max - 1 ? chapters.at(-1)
      : chapters.findLast(chapter => chapter.getBoundingClientRect().top <= innerHeight * .35);
    if (active !== current) {
      markActive(active);
      current = active;
    }
    if (reducedMotion.matches) return;

    const heroRect = hero.getBoundingClientRect();
    const fraction = clamp(-heroRect.top / heroRect.height);
    hero.style.setProperty('--hero-shift', `${fraction * 7}vh`);
    hero.style.setProperty('--hero-copy-opacity', String(clamp(1 - fraction * 1.45)));
  }
  function requestScrollUpdate() {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(updateScroll);
    }
  }
  addEventListener('scroll', requestScrollUpdate, { passive: true });
  addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScroll();

  const revealItems = [...document.querySelectorAll('.chapter-heading, .note, .frame-panel, .table-wrap, .chart')];
  const countItems = [...document.querySelectorAll('.hero-data strong, .chart-row b')];
  const countAnimations = new WeakSet();
  function countUp(element) {
    if (countAnimations.has(element)) return;
    countAnimations.add(element);
    const numberNode = [...element.childNodes].find(node => node.nodeType === Node.TEXT_NODE && /[\d]/.test(node.nodeValue));
    if (!numberNode) return;
    const match = numberNode.nodeValue.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match || reducedMotion.matches) return;
    const [, prefix, numeric, suffix] = match;
    const target = Number(numeric.replaceAll(',', ''));
    const decimals = numeric.includes('.') ? numeric.length - numeric.indexOf('.') - 1 : 0;
    const hasGrouping = numeric.includes(',');
    const start = performance.now();
    const duration = 900;
    const step = now => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = (target * eased).toFixed(decimals);
      const formatted = hasGrouping ? Number(value).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : value;
      numberNode.nodeValue = `${prefix}${formatted}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
      else numberNode.nodeValue = `${prefix}${numeric}${suffix}`;
    };
    numberNode.nodeValue = `${prefix}${(0).toFixed(decimals)}${suffix}`;
    requestAnimationFrame(step);
  }

  const revealTargets = [...new Set([...revealItems, ...countItems.filter(item => !item.closest('.hero-data'))])];
  if ('IntersectionObserver' in window && revealTargets.length) {
    try {
      const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-visible');
          if (countItems.includes(entry.target)) countUp(entry.target);
          revealObserver.unobserve(entry.target);
        }
      }), { rootMargin: '200px 0px', threshold: 0 });
      revealTargets.forEach(target => {
        target.classList.add('reveal-item');
        if (target.getBoundingClientRect().top <= innerHeight) {
          target.classList.add('is-visible');
          if (countItems.includes(target)) countUp(target);
        } else revealObserver.observe(target);
      });
      document.documentElement.classList.add('js-ready');
    } catch {
      document.documentElement.classList.remove('js-ready');
      revealTargets.forEach(target => target.classList.add('is-visible'));
      countItems.forEach(countUp);
    }
  } else {
    revealTargets.forEach(target => target.classList.add('is-visible'));
    countItems.forEach(countUp);
  }
  countItems.filter(item => item.closest('.hero-data')).forEach(countUp);

  const charts = [...document.querySelectorAll('.chart')];
  const animateCharts = () => charts.forEach(chart => chart.classList.add('chart-live'));
  if ('IntersectionObserver' in window) {
    const chartObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('chart-live');
        chartObserver.unobserve(entry.target);
      }
    }), { threshold: .25 });
    charts.forEach(chart => chartObserver.observe(chart));
  } else animateCharts();

  const heroVideo = hero.querySelector('video');
  if (!reducedMotion.matches) heroVideo.play().catch(() => {});
  reducedMotion.addEventListener?.('change', event => {
    requestScrollUpdate();
    if (event.matches) heroVideo.pause();
    else heroVideo.play().catch(() => {});
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (event.key.toLowerCase() === 'h') window.location.href = '../';
  });
})();
