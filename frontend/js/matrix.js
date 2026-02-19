const canvas = document.getElementById("matrix");
if (canvas) {
  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const chars = "ASSUSA01";
  const stars = "★☆";

  const usaSoft = [
    "rgba(255, 80, 80, 0.45)",
    "rgba(255, 255, 255, 0.45)",
    "rgba(80, 120, 255, 0.45)"
  ];

  const layers = [
    { fontSize: 12, speed: 0.25, drops: [], color: usaSoft[0] },
    { fontSize: 16, speed: 0.35, drops: [], color: usaSoft[1] },
    { fontSize: 20, speed: 0.45, drops: [], color: usaSoft[2] }
  ];

  layers.forEach(layer => {
    const cols = Math.floor(canvas.width / layer.fontSize);
    layer.drops = Array(cols).fill(1);
  });

  const starDrops = Array(Math.floor(canvas.width / 20)).fill(1);

  function usaGradient(y) {
    const h = canvas.height;
    if (y < h * 0.33) return usaSoft[0];
    if (y < h * 0.66) return usaSoft[1];
    return usaSoft[2];
  }

  function draw() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    layers.forEach(layer => {
      ctx.font = layer.fontSize + "px monospace";

      for (let i = 0; i < layer.drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * layer.fontSize;
        const y = layer.drops[i] * layer.fontSize;

        ctx.fillStyle = usaGradient(y);
        ctx.fillText(char, x, y);

        if (y > canvas.height && Math.random() > 0.995) {
          layer.drops[i] = 0;
        }

        layer.drops[i] += layer.speed;
      }
    });

    ctx.font = "18px monospace";
    for (let i = 0; i < starDrops.length; i++) {
      if (Math.random() > 0.985) {
        const star = stars[Math.floor(Math.random() * stars.length)];
        const x = i * 20;
        const y = starDrops[i] * 20;

        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.fillText(star, x, y);
      }

      if (starDrops[i] * 20 > canvas.height && Math.random() > 0.999) {
        starDrops[i] = 0;
      }

      starDrops[i] += 0.15;
    }
  }

  setInterval(draw, 60);

  window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}