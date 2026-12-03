(() => {
  const pointerMedia = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const overlayId = 'cursed-cursor';
  const stateAttribute = 'data-cursed-cursor-ready';
  const activeAttribute = 'data-cursed-cursor-active';
  const root = document.documentElement;
  if (root.hasAttribute(stateAttribute)) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  root.setAttribute(stateAttribute, '');
  canvas.id = overlayId;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998';

  const cursorStyle = document.createElement('style');
  cursorStyle.textContent = `@media (any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) {
    html[${activeAttribute}], html[${activeAttribute}] * { cursor: none !important; }
  }`;
  document.head.append(cursorStyle);

  const red = '255, 62, 96';
  const blue = '68, 163, 255';
  const purple = '176, 89, 255';
  const fullCircle = Math.PI * 2;
  const trailLife = 260;
  const burstDelay = 120;
  const burstLife = 640;
  const trail = [];
  const bursts = [];
  let sprites;
  let pointer;
  let center;
  let pressed = false;
  let lastCast = -Infinity;
  let fusion = 0;
  let frame = 0;
  let previousTime = 0;
  let width = 0;
  let height = 0;

  const enabled = () => pointerMedia.matches && !motionMedia.matches && !document.hidden;

  function glow(color) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const brush = sprite.getContext('2d');
    const gradient = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(0.12, '#f7f2ff');
    gradient.addColorStop(0.27, `rgba(${color}, 0.96)`);
    gradient.addColorStop(0.53, `rgba(${color}, 0.31)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 96, 96);
    return sprite;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5_000_000 / Math.max(1, width * height)));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.lineCap = 'round';
  }

  function orb(sprite, x, y, radius, alpha) {
    context.globalAlpha = alpha;
    context.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    context.globalAlpha = 1;
  }

  function ribbon(from, to, color, width, opacity) {
    if (opacity <= 0.01) return;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.strokeStyle = `rgba(${color}, ${opacity})`;
    context.lineWidth = width;
    context.stroke();
  }

  function drawTrail(now, current) {
    while (trail.length && now - trail[0].time >= trailLife) trail.shift();
    for (let i = 0; i < trail.length; i++) {
      const from = trail[i];
      const to = trail[i + 1] ?? current;
      // A stopped pointer lets the previous trail fade instead of stretching it again.
      if (to.time - from.time > 70) continue;
      const life = 1 - (now - from.time) / trailLife;
      const opacity = life ** 2 * 0.53;
      ribbon(from.red, to.red, red, 0.7 + life * 2.3, opacity * (1 - from.fusion));
      ribbon(from.blue, to.blue, blue, 0.7 + life * 2.3, opacity * (1 - from.fusion));
      ribbon(from.center, to.center, purple, 1 + life * 3.6, opacity * from.fusion);
    }
  }

  function drawBursts(now) {
    while (bursts.length && now - bursts[0].time >= burstDelay + burstLife) bursts.shift();
    for (const burst of bursts) {
      for (const delay of [0, 100]) {
        const progress = (now - burst.time - burstDelay - delay) / (burstLife - delay);
        if (progress <= 0 || progress >= 1) continue;
        const radius = 7 + (delay ? 45 : 77) * (1 - (1 - progress) ** 3);
        const opacity = (1 - progress) ** 2;
        context.beginPath();
        context.arc(burst.x, burst.y, radius, 0, fullCircle);
        context.strokeStyle = `rgba(${purple}, ${opacity * (delay ? 0.42 : 0.8)})`;
        context.lineWidth = 1 + opacity * 2.7;
        context.stroke();
        if (delay) continue;
        orb(sprites.purple, burst.x, burst.y, 18 + radius * 0.7, opacity * 0.28);
        for (let i = 0; i < 10; i++) {
          const angle = burst.angle + i * fullCircle / 10;
          const reach = radius * (0.77 + (i % 4) * 0.11);
          orb(sprites.purple, burst.x + Math.cos(angle) * reach,
            burst.y + Math.sin(angle) * reach, 3 + opacity * 3, opacity * 0.72);
        }
      }
    }
  }

  function render(now) {
    frame = 0;
    if (!pointer || !enabled()) {
      reset();
      return;
    }
    const seconds = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 1 / 60;
    previousTime = now;
    const follow = 1 - Math.exp(-44 * seconds);
    center.x += (pointer.x - center.x) * follow;
    center.y += (pointer.y - center.y) * follow;
    const charged = pressed || now - lastCast < 420;
    fusion += (Number(charged) - fusion) * (1 - Math.exp(-(charged ? 19 : 11) * seconds));

    const angle = now * 0.0062;
    const radius = 15 * (1 - fusion);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.65;
    const sample = {
      time: now,
      fusion,
      center: { x: center.x, y: center.y },
      red: { x: center.x + x, y: center.y + y },
      blue: { x: center.x - x, y: center.y - y },
    };
    const previous = trail[trail.length - 1];
    if (!previous || Math.hypot(center.x - previous.center.x, center.y - previous.center.y) > 1.1) {
      trail.push(sample);
      if (trail.length > 32) trail.shift();
    }

    context.clearRect(0, 0, width, height);
    drawTrail(now, sample);
    drawBursts(now);
    orb(sprites.red, sample.red.x, sample.red.y, 15, 0.93 * (1 - fusion));
    orb(sprites.blue, sample.blue.x, sample.blue.y, 15, 0.93 * (1 - fusion));
    orb(sprites.purple, center.x, center.y, 21 + 2 * Math.sin(now * 0.017), fusion);
    // The orbs ease toward the pointer; the center dot marks the actual hit position.
    context.beginPath();
    context.arc(pointer.x, pointer.y, 2, 0, fullCircle);
    context.strokeStyle = '#161123';
    context.lineWidth = 1.6;
    context.stroke();
    context.fillStyle = '#faf4ff';
    context.fill();
    root.toggleAttribute(activeAttribute, true);
    frame = requestAnimationFrame(render);
  }

  function followPointer(event) {
    if (event.pointerType !== 'mouse' || !enabled()) return false;
    pointer = { x: event.clientX, y: event.clientY };
    if (!center) center = { ...pointer };
    if (!sprites) sprites = { red: glow(red), blue: glow(blue), purple: glow(purple) };
    if (!canvas.isConnected) {
      document.body.append(canvas);
      resize();
    }
    if (!frame) frame = requestAnimationFrame(render);
    return true;
  }

  function reset() {
    cancelAnimationFrame(frame);
    root.removeAttribute(activeAttribute);
    frame = previousTime = fusion = 0;
    lastCast = -Infinity;
    pointer = center = undefined;
    pressed = false;
    trail.length = bursts.length = 0;
    canvas.remove();
  }

  const passive = { capture: true, passive: true };
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    if (!(event.buttons & 1)) pressed = false;
    followPointer(event);
  }, passive);
  window.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') {
      reset();
      return;
    }
    if (event.button !== 0 || !followPointer(event)) return;
    pressed = true;
    lastCast = performance.now();
    bursts.push({ ...pointer, time: lastCast, angle: lastCast * 0.0062 });
    if (bursts.length > 5) bursts.shift();
  }, passive);
  window.addEventListener('pointerup', event => {
    if (event.pointerType === 'mouse' && event.button === 0) pressed = false;
  }, passive);
  window.addEventListener('pointercancel', reset, passive);
  window.addEventListener('pointerout', event => {
    if (event.pointerType === 'mouse' && !event.relatedTarget) reset();
  }, passive);
  window.addEventListener('resize', () => { if (canvas.isConnected) resize(); }, { passive: true });
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  pointerMedia.addEventListener('change', reset);
  motionMedia.addEventListener('change', reset);
})();
