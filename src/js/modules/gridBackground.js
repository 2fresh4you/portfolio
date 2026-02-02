export function initGridBackground() {
  const canvas = document.getElementById("gridCanvas");
  if (!canvas) {
    console.warn("initGridBackground: #gridCanvas nicht gefunden.");
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.warn("initGridBackground: 2D-Context nicht verfügbar.");
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = window.devicePixelRatio || 1;

  let mouseX = -1000;
  let mouseY = -1000;
  let targetX = -1000;
  let targetY = -1000;
  let revealStrength = 0;
  let isActive = false;

  function resizeCanvas() {
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const onMove = (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    isActive = true;
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener(
    "pointerleave",
    () => {
      isActive = false;
    },
    { passive: true }
  );

  const smoothing = 0.95;
  const revealEase = 0.09;
  const revealRadius = 200;
  const revealFalloff = 240;
  const highlightAlpha = 0.3;
  const gridSize = 50;
  const lineWidth = 1.1;

  function drawHighlight() {
    ctx.clearRect(0, 0, width, height);
    if (revealStrength <= 0.001) return;

    const radius = revealRadius + revealFalloff * revealStrength;
    const alphaCenter = 1 * revealStrength;
    const alphaMid = 0.35 * revealStrength;
    const alphaOuter = 0.08 * revealStrength;

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = `rgba(255, 150, 150, ${highlightAlpha})`; //FARBE für GRID HOVER
    ctx.lineWidth = lineWidth;

    const offset = 0.5;
    for (let x = offset; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = offset; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "destination-in";
    const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, radius);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${alphaCenter})`);
    gradient.addColorStop(0.4, `rgba(255, 255, 255, ${alphaMid})`);
    gradient.addColorStop(0.75, `rgba(255, 255, 255, ${alphaOuter})`);
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    mouseX += (targetX - mouseX) * smoothing;
    mouseY += (targetY - mouseY) * smoothing;

    const targetReveal = isActive ? 1 : 0;
    revealStrength += (targetReveal - revealStrength) * revealEase;

    drawHighlight();
    requestAnimationFrame(animate);
  }

  animate();
}
