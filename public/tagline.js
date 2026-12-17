(() => {
  const words = ['ideas', 'complexity', 'imagination', 'vision'];
  const swap = document.querySelector('.swap');
  const word = swap.querySelector('.word');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer;
  function fit() {
    swap.style.width = word.offsetWidth + 'px';
  }
  function show() {
    word.classList.remove('enter');
    word.replaceChildren(...Array.from(words[current], (letter, index) => {
      const span = document.createElement('span');
      span.textContent = letter;
      span.style.setProperty('--i', index);
      return span;
    }));
    fit();
    word.classList.add('enter');
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || motion.matches) return;
    timer = setTimeout(() => {
      current = (current + 1) % words.length;
      show();
    }, current === 0 ? 4600 : 3200);
  }
  fit();
  document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
