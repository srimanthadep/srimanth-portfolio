(() => {
  const home = document.querySelector('.home');
  const gallery = document.querySelector('.gallery');
  const stage = gallery.querySelector('.fan-stage');
  const cards = [...gallery.querySelectorAll('figure')];
  const corners = [...document.querySelectorAll('.corner')];
  const title = gallery.querySelector('.active-name');
  const summary = document.createElement('p');
  summary.className = 'mobile-summary';
  stage.append(summary);
  const descriptions = cards.map(card => card.querySelector('p').textContent);
  const counter = gallery.querySelector('.position');
  const [prev, next] = gallery.querySelectorAll('button');
  const detail = document.querySelector('.detail');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const last = cards.length - 1;
  const number = value => String(value).padStart(2, '0');
  const clamp = (value, max = 1) => Math.max(0, Math.min(max, value));
  const names = cards.map(card => card.querySelector('strong').textContent);
  names[4] = 'Siara Dashboard';
  let active = 0, pivot = active, frame, stageWidth, start, travel, width, heights, top, origins;
  let target = 0, previousTime, previousScroll, drag, suppressClick = false;

  function label(index) {
    active = index;
    title.textContent = names[index];
    summary.textContent = descriptions[index];
    counter.textContent = number(index + 1) + ' / ' + number(cards.length);
    prev.disabled = index === 0;
    next.disabled = index === last;
    cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === index)));
  }

  function render(now) {
    const seconds = previousTime ? Math.min(.05, (now - previousTime) / 1000) : 1 / 60;
    previousTime = now;
    frame = null;
    const entry = reduce.matches ? 1 : clamp(scrollY / Math.max(1, start - 1));
    const ease = entry * entry * (3 - 2 * entry);
    const moving = entry > 0 && entry < 1;
    if (scrollY > 0) home.classList.add('entered');
    home.classList.toggle('scrolling', moving);
    home.classList.toggle('landed', !reduce.matches && entry === 1);
    if (!drag) {
      pivot += (target - pivot) * (reduce.matches ? 1 : 1 - Math.exp(-14 * seconds));
      if (Math.abs(target - pivot) < .001) pivot = target;
      else requestDraw();
    }
    if (Math.round(pivot) !== active) label(Math.round(pivot));
    const radius = width * 2.3;
    cards.forEach((card, i) => {
      const offset = i - pivot;
      const angle = offset * .176;
      const x = Math.sin(angle) * radius;
      const y = (1 - Math.cos(angle)) * radius;
      const rank = 1000 - Math.round(Math.abs(offset) * 100);
      card.style.zIndex = rank;
      card.style.transform = `translate(-50%) translate3d(${x}px,${y}px,0) rotate(${angle}rad)`;
      card.style.visibility = entry < 1 && i < corners.length ? 'hidden' : 'visible';
      if (i >= corners.length) {
        card.style.opacity = clamp((entry - .5) * 2);
        return;
      }
      if (!moving) return;
      const origin = origins[i];
      const height = heights[i];
      const corner = corners[i];
      const cx = origin.x + (stageWidth / 2 + x - origin.x) * ease;
      const cy = origin.y + (start - scrollY + top + height / 2 + y - origin.y) * ease;
      const scale = 1 + (width / origin.w - 1) * ease;
      const spin = origin.tilt * (1 - ease) + angle * ease;
      corner.style.zIndex = rank;
      corner.style.setProperty('--flight',
        `translate3d(${cx - origin.x}px, ${scrollY + cy - origin.y}px, 0) rotate(${spin}rad) scale(${scale})`);

    });
    if (!moving) corners.forEach(corner => corner.removeAttribute('style'));
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function measure() {
    home.classList.remove('scrolling');
    stageWidth = stage.clientWidth;
    start = gallery.offsetTop;
    travel = gallery.offsetHeight - stage.offsetHeight;
    width = cards[0].offsetWidth;
    heights = cards.map(card => card.offsetHeight);
    top = cards[0].offsetTop;
    origins = corners.map((corner, i) => {
      corner.removeAttribute('style');
      corner.firstElementChild.style.objectPosition = getComputedStyle(cards[i].querySelector('img')).objectPosition;
      const w = corner.offsetWidth, h = corner.offsetHeight;
      return { x: corner.offsetLeft + w/2, y: corner.offsetTop + h/2, w, h,
        tilt: parseFloat(getComputedStyle(corner).getPropertyValue('--tilt')) * Math.PI / 180 };
    });
    scroll();
  }
  function scroll() {
    if (!reduce.matches && travel > 0) {
      const progress = clamp((scrollY - start) / travel);
      if (progress !== previousScroll) {
        const position = progress * last;
        const base = Math.floor(position);
        const fraction = position - base;
        target = base + fraction * fraction * (3 - 2 * fraction);
        previousScroll = progress;
      }
    }
    requestDraw();
  }
  function choose(index) {
    target = clamp(index, last);
    requestDraw();
  }
  function open(i) {
    const img = cards[i].querySelector('img');
    detail.querySelector('img').src = img.currentSrc || img.src;
    detail.querySelector('img').alt = img.alt;
    detail.querySelector('h3').textContent = names[i];
    detail.querySelector('p').textContent = cards[i].querySelector('p').textContent;
    detail.showModal();
  }
  cards.forEach((card, i) => {
    card.querySelector('img').draggable = false;
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', names[i]);
    card.addEventListener('click', () => {
      if (!suppressClick) i === active ? open(i) : choose(i);
    });
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) choose(i) });
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        i === active ? open(i) : choose(i);
      }
    });
    card.addEventListener('pointerdown', event => {
      suppressClick = false;
      drag = { x: event.clientX, pivot };
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', event => {
      if (!drag || !card.hasPointerCapture(event.pointerId)) return;
      const delta = drag.x - event.clientX;
      if (Math.abs(delta) < 5 && !suppressClick) return;
      suppressClick = true;
      pivot = clamp(drag.pivot + delta / (width * .4), last);
      if (Math.round(pivot) !== active) label(Math.round(pivot));
      requestDraw();
    });
    card.addEventListener('lostpointercapture', () => {
      target = Math.round(pivot);
      drag = null;
      requestDraw();
    });
  });
  prev.onclick = () => choose(active - 1);
  next.onclick = () => choose(active + 1);
  stage.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') choose(active - 1);
    if (event.key === 'ArrowRight') choose(active + 1);
  });
  detail.querySelector('button').onclick = () => detail.close();
  detail.onclick = event => { if (event.target === detail) detail.close() };
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', measure);
  reduce.addEventListener('change', measure);
  label(active);
  measure();
})();
