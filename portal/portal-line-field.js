(() => {
  const columns = 54;
  const rows = 27;
  const sampleSize = 4;
  const widths = [1, 2, 3, 4];
  const opacities = [0.15, 0.49, 0.8, 1];

  const marks = {
    digital: 'M2 22H7V10H14V22H20V10H26V22H30',
    analog: 'M2 16C5.5 16 5.5 7 9.5 7S13.5 16 16 16 18.5 25 22.5 25 26.5 16 30 16',
    blog: 'M16 10C12.5 6.5 7.8 6 3.5 7.5V23C8 21.5 12.4 22 16 25C19.6 22 24 21.5 28.5 23V7.5C24.2 6 19.5 6.5 16 10V25M7.5 12C9.4 11.7 11.2 12.1 12.6 13M7.5 16.5C9.4 16.2 11.2 16.6 12.6 17.5M19.4 13C20.8 12.1 22.6 11.7 24.5 12M19.4 17.5C20.8 16.6 22.6 16.2 24.5 16.5',
  };

  function sampleMark(path) {
    const scratch = document.createElement('canvas');
    const size = columns * sampleSize;
    scratch.width = scratch.height = size;
    const context = scratch.getContext('2d');
    context.fillStyle = '#000';
    context.fillRect(0, 0, size, size);
    context.scale(size / 37, size / 37);
    context.translate(2.5, 2.5);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const mark = new Path2D(path);
    for (const [luminance, width] of [['#4d4d4d', 5.4], ['#b8b8b8', 3.3], ['#fff', 2.1]]) {
      context.strokeStyle = luminance;
      context.lineWidth = width;
      context.stroke(mark);
    }
    // The source is grayscale, so each RGB channel already equals its luminance.
    const pixels = context.getImageData(0, 0, size, size).data;
    const luminance = new Float32Array(columns * rows);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        let total = 0;
        for (let y = 0; y < sampleSize * 2; y++) {
          for (let x = 0; x < sampleSize; x++) {
            total += pixels[((row * sampleSize * 2 + y) * size + column * sampleSize + x) * 4];
          }
        }
        luminance[row * columns + column] = total / (255 * sampleSize ** 2 * 2);
      }
    }
    scratch.width = scratch.height = 0;
    return luminance;
  }

  // Find the brightest separated windows in the current quantized field.
  function scanField(levels) {
    const regions = [];
    for (let row = 3; row < rows - 3; row += 2) {
      for (let column = 5; column < columns - 5; column += 2) {
        let score = 0;
        for (let y = row - 2; y <= row + 2; y++) {
          for (let x = column - 4; x <= column + 4; x++) score += levels[y * columns + x];
        }
        if (score >= 32) regions.push({ row, column, score });
      }
    }
    regions.sort((a, b) => b.score - a.score);
    if (regions.length === 0) return [];
    const brightest = regions[0];
    const next = regions.find(region => region.score >= brightest.score * 0.5 &&
      Math.hypot(region.column - brightest.column, 2 * (region.row - brightest.row)) >= 15);
    return next ? [brightest, next] : [brightest];
  }

  function drawScan(field, left, top, cell) {
    const { context, detection, regions, scanOpacity } = field;
    context.strokeStyle = detection;
    context.fillStyle = detection;
    context.lineWidth = 1;
    context.font = '10px ui-monospace, monospace';
    context.globalAlpha = scanOpacity;
    const boxes = regions.map(({ column, row }) => ({
      x: left + (column - 4) * cell,
      y: top + (row * 2 - 4) * cell,
      column,
      row,
    }));
    if (boxes.length === 2) {
      const [a, b] = boxes;
      context.globalAlpha = 0.45 * scanOpacity;
      context.beginPath();
      context.moveTo(a.x + 4.5 * cell, a.y + 4 * cell);
      context.lineTo(b.x + 4.5 * cell, b.y + 4 * cell);
      context.stroke();
    }
    for (const { x, y, column, row } of boxes) {
      context.globalAlpha = 0.1 * scanOpacity;
      context.fillRect(x, y, 9 * cell, 8 * cell);
      context.globalAlpha = 0.85 * scanOpacity;
      context.strokeRect(x, y, 9 * cell, 8 * cell);
      context.fillText(`${String(column).padStart(2, '0')} / ${String(row * 2).padStart(2, '0')}`, x, y - 4);
    }
    context.globalAlpha = 1;
  }

  function render(field, now, moving) {
    const { context, canvas, bounds, luminance, levels, pointer } = field;
    const { width, height } = bounds;
    if (!width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    const physicalWidth = Math.round(width * dpr);
    const physicalHeight = Math.round(height * dpr);
    if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
      canvas.width = physicalWidth;
      canvas.height = physicalHeight;
    }
    context.setTransform(physicalWidth / width, 0, 0, physicalHeight / height, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineCap = 'butt';
    context.strokeStyle = field.color;

    const plotSize = Math.min(width - 40, height - 228);
    const cell = plotSize / columns;
    const rowHeight = 2 * cell;
    const left = (width - plotSize) / 2;
    const top = Math.min((height - plotSize) * 0.42, height - plotSize - 162);
    const elapsed = moving ? now / 1000 : 0;
    const impulseTime = moving ? (now - pointer.time) / 1000 : Infinity;
    const impulse = impulseTime < 1.3 ? 12 * Math.exp(-5.5 * impulseTime) * Math.sin(18 * impulseTime) : 0;
    const radius = plotSize * 0.3;
    const paths = widths.map(() => new Path2D());
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const index = row * columns + column;
        const signal = luminance[index];
        const drift = Math.sin(column * 0.27 + row * 0.36 - elapsed * 0.9 + field.phase) *
          Math.cos(column * 0.18 - row * 0.48 + elapsed * 0.43);
        const strength = signal * 0.94 + drift * (0.18 + signal * 0.08);
        const level = strength < 0.15 ? 0 : strength < 0.45 ? 1 : strength < 0.81 ? 2 : 3;
        levels[index] = level;
        const x = left + (column + 0.5) * cell;
        const y = top + (row + 0.5) * rowHeight;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = impulse ? Math.hypot(dx, dy) : 0;
        const displacement = distance > 0 && distance < radius
          ? impulse * (1 - distance / radius) ** 2 / distance
          : 0;
        const offsetX = dx * displacement;
        const offsetY = dy * displacement * 0.58;
        const halfLength = Math.max(0.5, rowHeight / 2 - 0.65);
        paths[level].moveTo(x + offsetX, y + offsetY - halfLength);
        paths[level].lineTo(x + offsetX, y + offsetY + halfLength);
      }
    }
    paths.forEach((path, level) => {
      context.globalAlpha = opacities[level];
      context.lineWidth = widths[level];
      context.stroke(path);
    });
    context.globalAlpha = 1;

    const showScan = field.hovered || field.focused;
    if (showScan && (!moving || now - field.lastScan >= 150)) {
      field.regions = scanField(levels);
      field.lastScan = now;
    }
    field.scanOpacity = moving
      ? field.scanOpacity + (Number(showScan) - field.scanOpacity) * 0.2
      : Number(showScan);
    if (field.scanOpacity > 0.02) drawScan(field, left, top, cell);
  }

  if (!window.Path2D) return;
  const fields = [...document.querySelectorAll('canvas[data-field]')].flatMap((canvas, phase) => {
    const context = canvas.getContext('2d');
    if (!context) return [];
    const card = canvas.closest('a');
    const style = getComputedStyle(card);
    return [{
      card, canvas, context, phase,
      color: style.getPropertyValue('--field-line').trim(),
      detection: style.getPropertyValue('--field-detection').trim(),
      luminance: sampleMark(marks[canvas.dataset.field]),
      levels: new Uint8Array(columns * rows),
      bounds: card.getBoundingClientRect(),
      pointer: { x: 0, y: 0, time: -Infinity },
      pendingPointer: null,
      hovered: false,
      focused: false,
      regions: [],
      lastScan: -Infinity,
      scanOpacity: 0,
    }];
  });
  if (!fields.length) return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('.motion-control');
  let moving = !preference.matches;
  let frame = 0;
  let renderedDpr = window.devicePixelRatio;

  function refresh(now) {
    frame = 0;
    renderedDpr = window.devicePixelRatio;
    for (const field of fields) {
      if (field.pendingPointer) {
        const bounds = field.card.getBoundingClientRect();
        const x = field.pendingPointer.clientX - bounds.left;
        const y = field.pendingPointer.clientY - bounds.top;
        if (field.pendingPointer.force || Math.hypot(x - field.pointer.x, y - field.pointer.y) > 2) {
          field.pointer = { x, y, time: now };
        }
        field.pendingPointer = null;
      }
      render(field, now, moving);
    }
    if (moving) schedule();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(refresh);
  }

  function setMotion(value) {
    moving = value;
    control.setAttribute('aria-pressed', String(value));
    schedule();
  }

  const resize = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      fields.find(field => field.canvas === target).bounds = contentRect;
    }
    schedule();
  });

  for (const field of fields) {
    const { card, canvas } = field;
    resize.observe(canvas, { box: 'device-pixel-content-box' });
    const queuePointer = (event, force = false) => {
      field.pendingPointer = { clientX: event.clientX, clientY: event.clientY, force };
      schedule();
    };
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      field.hovered = true;
      field.lastScan = -Infinity;
      queuePointer(event, true);
    });
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch') queuePointer(event);
    });
    card.addEventListener('pointerdown', event => queuePointer(event, true));
    card.addEventListener('pointerleave', () => {
      field.hovered = false;
      schedule();
    });
    card.addEventListener('focus', () => {
      field.focused = card.matches(':focus-visible');
      field.lastScan = -Infinity;
      schedule();
    });
    card.addEventListener('blur', () => {
      field.focused = false;
      schedule();
    });
  }

  function watchResolution() {
    const resolution = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    resolution.addEventListener('change', () => {
      watchResolution();
      schedule();
    }, { once: true });
  }

  watchResolution();
  window.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  // Some engines change the ratio without dispatching a media-query or resize event.
  // Check the ratio while paused and repaint only when it changes.
  setInterval(() => {
    if (!moving && renderedDpr !== window.devicePixelRatio) schedule();
  }, 500);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      schedule();
    }
  });
  preference.addEventListener('change', event => setMotion(!event.matches));
  control.addEventListener('click', () => setMotion(!moving));
  control.hidden = false;
  setMotion(moving);
})();
