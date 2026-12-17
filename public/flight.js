const logos = [...document.querySelectorAll('.service')];
const stage = document.querySelector('.scene');
const heading = stage.querySelector('h1');
const phone = matchMedia('(max-width: 639px) and (orientation: portrait)');
const desktop = matchMedia('(min-width: 1024px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Radii are percentages of the stage. Depth is the unrotated ellipse's sine.
const routes = [
  { rx: 26.4, ry: 11.3, tilt: .7, start: 4.566 },
  { rx: 34.2, ry: 31.7, tilt: -5.7, start: 1.988 },
  { rx: 34.5, ry: 25.7, tilt: 9.3, start: .556 },
  { rx: 47, ry: 37, tilt: -30, start: 4.485 },
  { rx: 36.7, ry: 33.7, tilt: -12.2, start: 6.184 },
  { rx: 32.2, ry: 28.9, tilt: -16.9, start: 3.247 }
];
// Stack the silhouette along the Z axis to give each mark a solid rim.
const solids = logos.map(logo => {
  const solid = logo.querySelector('.solid');
  const layers = document.createDocumentFragment();
  for (let depth = 8; depth >= 0; depth--) {
    const edge = document.createElement('span');
    edge.className = 'edge';
    edge.style.transform = `translateZ(${-depth}px)`;
    layers.append(edge);
  }
  solid.prepend(layers);
  return solid;
});
let hovered = null, orbitTime = 0;
let width, height, orbitWidth, orbitHeight, frame, previous = null;
function measure() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  // Inset the paths by the maximum logo size so edge-on passes stay in frame.
  orbitWidth = width - logos[0].offsetWidth * 1.08;
  orbitHeight = Math.min(height - logos[0].offsetHeight * 1.08, width * .92);
  if (desktop.matches) {
    // Keep the widest ellipse just outside the longer line of the name.
    orbitWidth = Math.min(orbitWidth, heading.offsetWidth * 1.15);
    orbitHeight = Math.min(orbitHeight, heading.offsetHeight * 1.4);
  }
  draw();
}
function draw() {
  logos.forEach((logo, index) => {
    const route = routes[index];
    const angle = (phone.matches ? (index + .5) * Math.PI / 3 : route.start) - .26 * orbitTime;
    const depth = Math.sin(angle);
    const tilt = route.tilt * Math.PI / 180;
    const dx = route.rx * Math.cos(angle), dy = route.ry * depth;
    let x = width / 2 + orbitWidth * (dx * Math.cos(tilt) - dy * Math.sin(tilt)) / 100;
    let y = height / 2 + orbitHeight * (dx * Math.sin(tilt) + dy * Math.cos(tilt)) / 100;
    if (phone.matches) {
      // Space the six marks around the two lines, clear of the tagline.
      x = width / 2 + width * .445 * Math.cos(angle);
      y = height / 2 + Math.min(width * .35, height * .205) * depth;
    }
    const scale = .648 * (.8 + (depth + 1) * .14);
    logo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    solids[index].style.transform = `rotateX(${-13 + 7 * depth}deg) rotateY(${24 * Math.cos(angle)}deg) rotateZ(${5 * depth}deg)`;
    logo.style.zIndex = depth > (phone.matches ? .6 : 0) || hovered === logo ? '30' : '10';
  });
}
let speed = 1;
let visible = true;
function animate(now) {
  const dt = previous === null ? 0 : Math.min((now - previous) / 1000, .1);
  speed += ((hovered ? 0 : 1) - speed) * (1 - Math.exp(-10 * dt));
  orbitTime += dt * speed;
  previous = now;
  draw();
  frame = requestAnimationFrame(animate);
}
function resume() {
  cancelAnimationFrame(frame);
  previous = null;
  if (visible && !reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(animate);
}
logos.forEach(logo => {
  logo.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') hovered = logo;
  });
  logo.addEventListener('pointerleave', () => { if (hovered === logo) hovered = null });
});
const layoutObserver = new ResizeObserver(measure);
layoutObserver.observe(stage);
layoutObserver.observe(heading);
desktop.addEventListener('change', measure);
document.addEventListener('visibilitychange', resume);
reducedMotion.addEventListener('change', resume);
measure();
resume();

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  resume();
}).observe(stage);
