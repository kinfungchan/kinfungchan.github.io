(() => {
  const field = document.querySelector('.floating-elements');
  if (!field) return;

  const namespace = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const create = (name, attributes) => {
    const element = document.createElementNS(namespace, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };
  // Deterministic values keep the composition consistent across visits.
  const random = (seed) => {
    const value = Math.sin(seed * 127.1 + 41.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const elements = Array.from({ length: 32 }, (_, index) => {
    const group = create('g', { class: 'floating-element' });
    const skew = (random(index + 11) - .5) * 32;
    const points = [[-34 + skew, -26], [31 + skew, -26], [34 - skew, 26], [-31 - skew, 26]];
    group.appendChild(create('polygon', { points: points.map((point) => point.join(',')).join(' ') }));
    points.forEach(([x, y]) => group.appendChild(create('circle', { cx: x, cy: y, r: 3 })));
    field.appendChild(group);
    return {
      group,
      x: .03 + random(index + 90) * .94,
      y: random(index + 160),
      width: .45 + random(index + 210) * .75,
      height: .38 + random(index + 260) * .9,
      rotation: (random(index + 310) - .5) * 65,
      speed: .1 + random(index + 360) * .25,
      direction: index % 2 ? 1 : -1,
    };
  });

  let frame = 0;
  const draw = () => {
    frame = 0;
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    const scroll = reducedMotion.matches ? 0 : window.scrollY;
    const size = Math.min(1, Math.max(.55, width / 900));
    field.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    elements.forEach((element) => {
      const travel = height + 160;
      const y = ((element.y * travel - scroll * element.speed * element.direction) % travel + travel) % travel - 80;
      const x = element.x * width + Math.sin(scroll * .001 * element.direction + element.y * 8) * (reducedMotion.matches ? 0 : 20);
      const angle = element.rotation + (reducedMotion.matches ? 0 : scroll * .008 * element.direction);
      element.group.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + angle.toFixed(2) + ') scale(' + (element.width * size).toFixed(3) + ' ' + (element.height * size).toFixed(3) + ')');
    });
  };
  const schedule = () => { if (!frame) frame = window.requestAnimationFrame(draw); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', schedule);
  draw();
})();
