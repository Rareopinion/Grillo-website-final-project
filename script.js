const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const random = (min, max) => min + Math.random() * (max - min);

const TAU = Math.PI * 2;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const christmas = document.body.classList.contains("christmas");

document.documentElement.classList.add("js");

const spitCanvas = $("#spit");
const pen = spitCanvas.getContext("2d");
const MEAT_TOP = 100;
const MEAT_HEIGHT = 520;
const CENTRE = 290;
const MEAT_COLOURS = ["#d98a3d", "#c06f2e", "#e7a857", "#9d4f22", "#efc27a"];

const meatWidth = (y) => {
  const depth = (y - MEAT_TOP) / MEAT_HEIGHT;
  return 78 + 88 * Math.sin(Math.PI * Math.min(1, depth * 0.85 + 0.08)) - 46 * depth;
};

function createMeatTexture() {
  const texture = document.createElement("canvas");
  texture.width = 1024;
  texture.height = MEAT_HEIGHT;
  const brush = texture.getContext("2d");
  brush.fillStyle = "#b4652c";
  brush.fillRect(0, 0, 1024, MEAT_HEIGHT);

  const patch = (px, py, width, height, colour, opacity) => {
    brush.globalAlpha = opacity;
    brush.fillStyle = colour;
    for (const offset of [-1024, 0, 1024]) {
      brush.beginPath();
      brush.ellipse(px + offset, py, width, height, random(-0.15, 0.15), 0, TAU);
      brush.fill();
    }
  };

  for (let y = 0; y < MEAT_HEIGHT; y += 13) {
    for (let i = 0; i < 34; i++) {
      const px = random(0, 1024);
      const py = y + random(-5, 5);
      patch(px, py + 5, random(18, 48), random(4, 8), "#4a1f0c", 0.55);
      patch(px, py, random(16, 46), random(4, 9), MEAT_COLOURS[i % MEAT_COLOURS.length], 0.95);
    }
  }
  for (let i = 0; i < 700; i++) {
    patch(random(0, 1024), random(0, MEAT_HEIGHT), random(2, 13), random(1, 5), "#2b1006", random(0.3, 0.8));
  }
  for (let i = 0; i < 900; i++) {
    patch(
      random(0, 1024),
      random(0, MEAT_HEIGHT),
      random(1, 5),
      random(0.6, 1.6),
      "#ffe3a6",
      random(0.25, 0.7),
    );
  }
  return texture;
}

const meatTexture = createMeatTexture();
let shavings = [];
let smokePuffs = [];
let sparks = [];

function gradient(shape, stops) {
  stops.forEach(([position, colour]) => shape.addColorStop(position, colour));
  return shape;
}

function drawBackground(seconds) {
  const strength = 0.38 + 0.06 * Math.sin(seconds * 9);
  pen.fillStyle = gradient(pen.createRadialGradient(CENTRE, 360, 40, CENTRE, 360, 330), [
    [0, `rgba(255,130,30,${strength})`],
    [1, "rgba(255,90,0,0)"],
  ]);
  pen.fillRect(0, 0, 600, 760);
  pen.fillStyle = gradient(pen.createLinearGradient(CENTRE - 9, 0, CENTRE + 9, 0), [
    [0, "#555"],
    [0.4, "#eee"],
    [1, "#444"],
  ]);
  pen.fillRect(CENTRE - 7, 40, 14, 650);
}

function drawMeat(seconds) {
  const slices = 90;
  for (let i = 0; i < slices; i++) {
    const start = -Math.PI / 2 + (Math.PI * i) / slices;
    const end = -Math.PI / 2 + (Math.PI * (i + 1)) / slices;
    const textureX = ((((start / TAU) * 1024 + seconds * 90) % 1024) + 1024) % 1024;
    const textureWidth = Math.min(1024 / slices / 2 + 1, 1024 - textureX);
    for (let y = 0; y < MEAT_HEIGHT; y += 8) {
      const radius = meatWidth(MEAT_TOP + y) + 4 * Math.sin(y * 0.21 + Math.floor(textureX / 60));
      const left = CENTRE + Math.sin(start) * radius;
      const right = CENTRE + Math.sin(end) * radius;
      pen.drawImage(meatTexture, textureX, y, textureWidth, 8, left, MEAT_TOP + y, right - left + 1, 9);
    }
  }
}

function drawShading() {
  pen.save();
  pen.beginPath();
  for (let y = 0; y <= MEAT_HEIGHT; y += 8) pen.lineTo(CENTRE - meatWidth(MEAT_TOP + y) - 8, MEAT_TOP + y);
  for (let y = MEAT_HEIGHT; y >= 0; y -= 8)
    pen.lineTo(CENTRE + meatWidth(MEAT_TOP + y) + 8, MEAT_TOP + y + 8);
  pen.clip();
  pen.fillStyle = gradient(pen.createLinearGradient(CENTRE - 170, 0, CENTRE + 170, 0), [
    [0, "rgba(20,5,0,.85)"],
    [0.3, "rgba(20,5,0,.1)"],
    [0.42, "rgba(255,215,140,.28)"],
    [0.65, "rgba(20,5,0,.1)"],
    [1, "rgba(20,5,0,.8)"],
  ]);
  pen.fillRect(0, MEAT_TOP, 600, MEAT_HEIGHT + 10);
  pen.restore();
}

function drawOval(y, width, height, colour) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.ellipse(CENTRE, y, width, height, 0, 0, TAU);
  pen.fill();
}

function drawTomatoesAndPlate() {
  for (let i = -2; i <= 2; i++) {
    const px = CENTRE + i * 30;
    pen.fillStyle = gradient(pen.createRadialGradient(px - 6, MEAT_TOP - 14, 2, px, MEAT_TOP - 8, 19), [
      [0, "#ffb07a"],
      [0.4, "#d93a1c"],
      [1, "#6b1408"],
    ]);
    pen.beginPath();
    pen.arc(px, MEAT_TOP - 8 + Math.abs(i) * 3, 18, 0, TAU);
    pen.fill();
  }
  drawOval(690, 200, 26, "#8d8780");
  drawOval(686, 176, 18, "#4b4743");
}

function drawShaving(piece) {
  piece.speedY += 0.22;
  piece.x += piece.speedX;
  piece.y += piece.speedY;
  piece.angle += 0.12;
  pen.save();
  pen.translate(piece.x, piece.y);
  pen.rotate(piece.angle);
  pen.fillStyle = piece.colour;
  pen.beginPath();
  pen.moveTo(-piece.size, 0);
  pen.quadraticCurveTo(0, -piece.size * 0.7, piece.size, 0);
  pen.quadraticCurveTo(0, piece.size * 0.25, -piece.size, 0);
  pen.fill();
  pen.restore();
}

function drawKnife(px, py) {
  pen.save();
  pen.translate(px, py);
  pen.rotate(0.62);
  pen.fillStyle = gradient(pen.createLinearGradient(-8, 0, 12, 0), [
    [0, "#fff"],
    [0.5, "#9aa0a6"],
    [1, "#e9edf0"],
  ]);
  pen.beginPath();
  pen.moveTo(-4, -12);
  pen.lineTo(160, -12);
  pen.lineTo(160, 10);
  pen.lineTo(20, 10);
  pen.quadraticCurveTo(-8, 8, -4, -12);
  pen.fill();
  pen.fillStyle = "#17110d";
  pen.beginPath();
  pen.roundRect(158, -15, 76, 28, 9);
  pen.fill();
  pen.restore();
}

function drawSlicing(seconds) {
  const cycle = (seconds % 1.8) / 1.8;
  const cutting = cycle < 0.7;
  const travel = cutting ? cycle / 0.7 : 1 - (cycle - 0.7) / 0.3;
  const knifeY = 170 + travel * 350;
  const knifeX = CENTRE + meatWidth(knifeY) - 14 + (cutting ? 0 : 34);

  if (cutting && Math.random() < 0.55) {
    shavings.push({
      x: knifeX,
      y: knifeY + 8,
      speedX: random(0.3, 2.4),
      speedY: random(-1, 1),
      angle: random(0, TAU),
      size: random(7, 17),
      colour: MEAT_COLOURS[shavings.length % MEAT_COLOURS.length],
    });
  }
  shavings = shavings.filter((piece) => piece.y < 678);
  shavings.forEach(drawShaving);
  drawKnife(knifeX, knifeY);
}

function drawSmokeAndSparks() {
  if (Math.random() < 0.12) {
    smokePuffs.push({ x: CENTRE + random(-90, 90), y: random(120, 330), radius: random(8, 18), life: 1 });
  }
  smokePuffs = smokePuffs.filter((puff) => puff.life > 0);
  smokePuffs.forEach((puff) => {
    puff.y -= 0.8;
    puff.radius += 0.35;
    puff.life -= 0.008;
    pen.fillStyle = gradient(pen.createRadialGradient(puff.x, puff.y, 0, puff.x, puff.y, puff.radius), [
      [0, `rgba(240,225,205,${Math.max(0, puff.life) * 0.16})`],
      [1, "rgba(240,225,205,0)"],
    ]);
    pen.fillRect(puff.x - puff.radius, puff.y - puff.radius, puff.radius * 2, puff.radius * 2);
  });

  if (Math.random() < 0.2) sparks.push({ x: CENTRE + random(-190, 190), y: 670, life: 1 });
  sparks = sparks.filter((spark) => spark.life > 0);
  sparks.forEach((spark) => {
    spark.y -= 1.6;
    spark.x += Math.sin(spark.y / 20);
    spark.life -= 0.012;
    pen.fillStyle = `rgba(255,170,50,${Math.max(0, spark.life)})`;
    pen.fillRect(spark.x, spark.y, 3, 3);
  });
}

function draw(milliseconds) {
  const seconds = milliseconds / 1000;
  pen.clearRect(0, 0, 600, 760);
  drawBackground(seconds);
  drawMeat(seconds);
  drawShading();
  drawTomatoesAndPlate();
  drawSlicing(seconds);
  drawSmokeAndSparks();
}

if (still) {
  draw(600);
} else {
  requestAnimationFrame(function frame(time) {
    draw(time);
    requestAnimationFrame(frame);
  });
}

function onVisible(elements, action) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry) => {
          action(entry.target);
          observer.unobserve(entry.target);
        });
    },
    { rootMargin: "0px 0px -40px" },
  );
  elements.forEach((element) => observer.observe(element));
}

function particle(className, px, py, keyframes, duration) {
  const dot = document.body.appendChild(document.createElement("i"));
  dot.className = className;
  dot.style.left = `${px}px`;
  dot.style.top = `${py}px`;
  dot.animate(keyframes, duration).onfinish = () => dot.remove();
}

function burst(px, py, count, spread) {
  for (let i = 0; i < count; i++) {
    const move = `translate(${random(-spread, spread)}px, ${random(-spread, spread)}px) scale(.3)`;
    particle("spark", px, py, [{ opacity: 1 }, { opacity: 0, transform: move }], 900);
  }
}

$("#intro").onclick = () => $("#intro").classList.add("skip");
onVisible($$("section:not(.hero, #pick)"), (section) => section.classList.add("in"));

addEventListener("scroll", () => {
  $("#bar").style.width = `${(100 * scrollY) / (document.body.scrollHeight - innerHeight)}%`;
});
$("#up").onclick = () => scrollTo({ top: 0, behavior: "smooth" });

$$("[data-filter]").forEach((button) => {
  button.onclick = () => {
    $$("[data-filter]").forEach((other) => other.classList.toggle("solid", other === button));
    $$(".card").forEach((card) => {
      card.hidden = button.dataset.filter === "cheese" && !card.hasAttribute("data-cheese");
    });
  };
});

const names = $$(".card h3").map((heading) => heading.textContent);
$("#spin").onclick = () => {
  const button = $("#spin");
  const result = $("#result");
  let turns = 0;
  let delay = 50;
  button.disabled = true;
  result.parentNode.classList.remove("win");
  (function step() {
    result.textContent = names[Math.floor(Math.random() * names.length)];
    delay *= 1.13;
    if (++turns < 20) {
      setTimeout(step, still ? 0 : delay);
      return;
    }
    button.disabled = false;
    button.textContent = "Spin again";
    result.parentNode.classList.add("win");
    const box = result.getBoundingClientRect();
    if (!still) burst(box.x + box.width / 2, box.y, 40, 200);
  })();
};

$$(".gallery img").forEach((photo) => {
  photo.onclick = () => {
    $("#lightbox img").src = photo.src;
    $("#lightbox").hidden = false;
  };
});
$("#lightbox").onclick = () => {
  $("#lightbox").hidden = true;
};

function addPointerEffects() {
  const glow = document.body.appendChild(document.createElement("div"));
  glow.className = "glow";
  let last = 0;
  addEventListener("pointermove", (event) => {
    glow.style.opacity = 1;
    glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    if (event.timeStamp - last < 40) return;
    last = event.timeStamp;
    particle(
      "trail",
      event.clientX,
      event.clientY,
      [{ opacity: 0.8 }, { opacity: 0, transform: "translateY(-30px) scale(.2)" }],
      600,
    );
  });
  addEventListener("pointerdown", (event) => burst(event.clientX, event.clientY, 12, 70));

  $$(".card").forEach((card) => {
    card.onpointermove = (event) => {
      const box = card.getBoundingClientRect();
      const turnY = ((event.clientX - box.left) / box.width - 0.5) * 12;
      const turnX = (0.5 - (event.clientY - box.top) / box.height) * 12;
      card.style.transform = `perspective(600px) rotateY(${turnY}deg) rotateX(${turnX}deg)`;
    };
    card.onpointerleave = () => {
      card.style.transform = "";
    };
  });
}

function animateHeadings() {
  $$("h2").forEach((heading) => {
    const text = heading.textContent;
    heading.setAttribute("aria-label", text);
    heading.innerHTML = [...text]
      .map((letter, i) => `<span aria-hidden="true" style="transition-delay:${i * 45}ms">${letter}</span>`)
      .join("");
  });
  onVisible($$("h2"), (heading) => heading.classList.add("go"));
}

function countRatings() {
  onVisible($$(".ratings b"), (element) => {
    const end = Number(element.textContent);
    let start;
    requestAnimationFrame(function frame(time) {
      start ??= time;
      const progress = Math.min(1, (time - start) / 1200);
      element.textContent = (end * progress).toFixed(1);
      if (progress < 1) requestAnimationFrame(frame);
    });
  });
}

function fallingSky() {
  const canvas = $("#sky");
  const context = canvas.getContext("2d");
  const dots = Array.from({ length: 45 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: random(0.0006, 0.0018),
    size: random(1, 2.8),
  }));
  const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  };
  resize();
  addEventListener("resize", resize);
  requestAnimationFrame(function frame() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = christmas ? "rgba(255,255,255,.7)" : "rgba(255,165,60,.6)";
    dots.forEach((dot) => {
      dot.y = (dot.y + (christmas ? dot.speed : 1 - dot.speed)) % 1;
      context.beginPath();
      context.arc(dot.x * canvas.width + Math.sin(dot.y * 20) * 10, dot.y * canvas.height, dot.size, 0, TAU);
      context.fill();
    });
    requestAnimationFrame(frame);
  });
}

if (!still) {
  addPointerEffects();
  animateHeadings();
  countRatings();
  fallingSky();
}
