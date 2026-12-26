(() => {
  const meshes = document.querySelectorAll('.scroll-mesh');
  if (!meshes.length) return;

  const namespace = 'http://www.w3.org/2000/svg';
  const columns = 8;
  const rows = 2;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const create = (name, attributes) => {
    const element = document.createElementNS(namespace, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };

  const diagrams = Array.from(meshes, (mesh, index) => {
    const cells = [];
    const nodes = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const cell = create('polygon', { class: (row + column) % 3 === 0 ? 'mesh-cell mesh-cell-accent' : 'mesh-cell' });
        mesh.appendChild(cell);
        cells.push({ element: cell, row, column });
      }
    }
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const node = create('circle', { class: 'mesh-node', r: '2.5' });
        mesh.appendChild(node);
        nodes.push({ element: node, row, column });
      }
    }
    return { mesh, cells, nodes, index };
  });

  let frame = 0;
  const draw = () => {
    frame = 0;
    const viewport = window.innerHeight || 1;
    diagrams.forEach(({ mesh, cells, nodes, index }) => {
      const rect = mesh.getBoundingClientRect();
      const progress = reducedMotion.matches ? 0 : Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
      const point = (row, column) => {
        const x = 28 + column * 83;
        const y = 31 + row * 29;
        const edge = Math.sin(Math.PI * column / columns);
        const bend = Math.sin(progress * Math.PI * 2 + column * .65 + index * 1.4) * edge;
        return [x + bend * (row - 1) * 5, y + bend * 16];
      };
      cells.forEach(({ element, row, column }) => {
        const corners = [point(row, column), point(row, column + 1), point(row + 1, column + 1), point(row + 1, column)];
        element.setAttribute('points', corners.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' '));
      });
      nodes.forEach(({ element, row, column }) => {
        const [x, y] = point(row, column);
        element.setAttribute('cx', x.toFixed(2));
        element.setAttribute('cy', y.toFixed(2));
      });
    });
  };
  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(draw);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', schedule);
  draw();
})();
