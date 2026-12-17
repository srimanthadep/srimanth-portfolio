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
  let reduced = reduce.matches;
  const last = cards.length - 1;
  // Preserve the original scroll distance per project.
  gallery.style.setProperty('--fan-height', (100 + 37 * last) + 'svh');
  const number = value => String(value).padStart(2, '0');
  const clamp = (value, max = 1) => Math.max(0, Math.min(max, value));
  const names = cards.map(card => card.querySelector('strong').textContent);
  names[4] = 'Siara Dashboard';
  const scene = home.querySelector('.scene');
  const captions = [stage.querySelector('.fan-heading'), stage.querySelector('.fan-controls'), summary];
  const smooth = t => t * t * (3 - 2 * t);
  const ramp = (value, from, to) => smooth(clamp((value - from) / (to - from)));
  const mix = (a, b, weight) => a + (b - a) * weight;
  let active = 0, pivot = active, frame, start, travel, width, origins;
  const initialTime = performance.now();
  const intro = [];
  let entry, lead, goal, renderedEntry;
  let target = 0, previousTime, previousScroll, drag, suppressClick = false;

  function label(index) {
    active = index;
    const url = cards[index].dataset.url;
    title.textContent = names[index];
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = names[index];
      title.replaceChildren(link);
    }
    summary.textContent = descriptions[index];
    counter.textContent = number(index + 1) + ' / ' + number(cards.length);
    prev.disabled = index === 0;
    next.disabled = index === last;
    cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === index)));
  }

  // Two coupled filters form a critically damped spring. Integrating both
  // together keeps velocity continuous even when a swipe reverses abruptly.
  function advanceEntry(seconds) {
    if (Math.abs(goal - entry) + Math.abs(goal - lead) < .00025) {
      entry = lead = goal;
      return;
    }
    const step = 26 * seconds;
    const decay = Math.exp(-step);
    entry = goal + (entry - goal + step * (lead - goal)) * decay;
    lead = goal + (lead - goal) * decay;
    requestDraw();
  }

  function render(now) {
    frame = null;
    const seconds = previousTime ? Math.min(.04, (now - previousTime) / 1000) : 1 / 60;
    previousTime = now;
    advanceEntry(seconds);
    if (!drag) {
      pivot = mix(pivot, target, reduced ? 1 : 1 - Math.exp(-14 * seconds));
      if (Math.abs(target - pivot) < .00025) pivot = target;
      else requestDraw();
    }
    if (Math.round(pivot) !== active) label(Math.round(pivot));

    if (renderedEntry !== entry) {
      renderedEntry = entry;
      const reveal = ramp(entry, .69, .97);
      scene.style.opacity = reduced ? 1 : 1 - ramp(entry, .04, .44);
      const inFlight = entry < .94;
      if (stage.inert !== inFlight) stage.inert = inFlight;
      captions.forEach((element, i) => {
        element.style.opacity = reveal;
        element.style.translate = '0 ' + ((1 - reveal) * (i === 0 ? 32 : 18)) + 'px';
      });
    }

    const radius = width * 2.3;
    const spread = ramp(entry, .44, 1);
    const floating = 1 - ramp(entry, 0, .35);
    if (floating) requestDraw();
    cards.forEach((card, i) => {
      const offset = i - pivot;
      const angle = offset * .176;
      const x = Math.sin(angle) * radius;
      const y = (1 - Math.cos(angle)) * radius;
      card.style.zIndex = 1000 - Math.round(Math.abs(offset) * 100);
      if (i >= corners.length) card.style.opacity = ramp(entry, .65, .94);
      if (entry === 1 || i >= corners.length) {
        card.style.transform = `translate(-50%) translate3d(${x}px,${y}px,0) rotate(${angle}rad)`;
        return;
      }

      // Bring the lower pair in behind the lead card before opening the fan.
      const origin = origins[i];
      const gather = ramp(entry, i * .022, .91 + i * .03);
      const curve = Math.sin(gather * Math.PI) * origin.arc;
      const bob = Math.cos((now - initialTime) * Math.PI / 6000 + i * .65) * floating;
      const dx = origin.x * (1 - gather) + x * spread;
      const dy = origin.y * (1 - gather) + y * spread + curve - 3 * bob;
      const scale = mix(origin.scale, 1, gather);
      const spin = origin.tilt * (1 - gather) + angle * spread - bob * .01;
      card.style.transform = `translate(-50%) translate3d(${dx}px,${dy}px,0) rotate(${spin}rad) scale(${scale})`;
    });
    if (!frame) previousTime = null;
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function measure() {
    start = scene.getBoundingClientRect().height;
    home.style.setProperty('--hero-height', start + 'px');
    home.classList.toggle('with-flight', !reduced);
    const stageWidth = stage.clientWidth;
    travel = gallery.offsetHeight - stage.offsetHeight - (reduced ? 0 : start);
    const cardStyle = getComputedStyle(cards[0]);
    width = parseFloat(cardStyle.width);
    const top = parseFloat(cardStyle.top);
    origins = corners.map((corner, i) => {
      const source = getComputedStyle(corner);
      const w = parseFloat(source.width);
      const height = parseFloat(getComputedStyle(cards[i]).height);
      return {
        x: parseFloat(source.left) + w / 2 - stageWidth / 2,
        y: parseFloat(source.top) + parseFloat(source.height) / 2 - top - height / 2,
        scale: w / width,
        tilt: parseFloat(source.getPropertyValue('--tilt')) * Math.PI / 180,
        arc: start * [.02, .045, -.055, -.035][i]
      };
    });
    renderedEntry = undefined;
    scroll();
    if (entry === undefined || reduced) entry = lead = goal;
  }

  function scroll() {
    goal = reduced ? 1 : clamp(scrollY / Math.max(1, start - .5));
    // Let the entrance finish sooner if the visitor scrolls immediately.
    if (goal > 0 && intro.length) {
      for (const animation of intro.splice(0)) {
        if (animation.playState !== 'finished') animation.updatePlaybackRate(4);
      }
    }
    if (!reduced && travel > 0) {
      const progress = clamp((scrollY - start) / travel);
      if (progress !== previousScroll || (goal < .94 && target !== 0)) {
        const position = progress * last;
        const base = Math.floor(position);
        target = base + smooth(position - base);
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
    const link = detail.querySelector('a');
    const url = cards[i].dataset.url;
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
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
  reduce.addEventListener('change', event => {
    reduced = event.matches;
    if (reduced) {
      for (const animation of intro.splice(0)) animation.cancel();
    }
    previousScroll = undefined;
    measure();
    entry = lead = goal;
  });
  label(active);
  measure();
  if (!entry) {
    corners.forEach((corner, i) => {
      const css = getComputedStyle(corner);
      const dx = css.getPropertyValue('--enter-x');
      const dy = css.getPropertyValue('--enter-y');
      const entrance = cards[i].querySelector('.project-frame').animate([
        { opacity: 0, transform: `translate(${dx}, ${dy}) rotate(${origins[i].tilt}rad) scale(.94)` },
        { opacity: 1, transform: 'none' }
      ], { duration: 1100, delay: i * 75, easing: 'cubic-bezier(.18,.8,.22,1)', fill: 'backwards' });
      intro.push(entrance);
    });
  }
})();
