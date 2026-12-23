// The SVG sky shares these coordinates with the 1774 × 760 architectural section.
function smooth(from, to, value) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function layer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

// Use the alpha contours of the actual poses as soft graphite silhouettes.
function silhouette(image, sleeping = false) {
  const ink = layer(image.naturalWidth, image.naturalHeight);
  if (sleeping) {
    // Keep the pale bedding and pillow visible beneath the head.
    ink.drawImage(image, 0, 0);
    ink.clip(new Path2D('M409 38H532V96Q475 91 442 109L432 132H410Z'));
    ink.clearRect(0, 0, image.naturalWidth, image.naturalHeight);
  }
  // Only the shadow lands inside the canvas, even without canvas filter support.
  ink.shadowColor = '#302e2c';
  ink.shadowBlur = 4.6;
  ink.shadowOffsetX = image.naturalWidth;
  ink.drawImage(image, -image.naturalWidth, 0);
  return ink.canvas;
}

// One continuous floor runs down through the lounge and up to the bed.
const interior = new Path2D('M61 342H1712V656H1344V675H1321V693H1298V710H1277V733H904V705H858V717H838V728H820V740H800V751H465V740H447V728H429V717H410V705H365V733H61Z');
const windows = new Path2D(
  'M85 540H384V585H85Z' +
  'M424 364H562V686H532V692H516V701H424Z' +
  'M570 364H709V686H570Z' +
  'M717 364H839V701H767V692H751V686H717Z' +
  'M1359 447H1663V594H1359Z'
);
const rooflight = { left: 925, top: 325, width: 410, depth: 17, panes: 5 };
const wall = new Path2D(interior);
wall.addPath(windows);

function drawStudio(context, shell) {
  context.save();
  context.drawImage(shell, 0, 0, 1774, 887);
  const { left, top, width, depth, panes } = rooflight;
  context.fillStyle = '#504b45';
  for (let i = 1; i < panes; i++) context.fillRect(left + width * i / panes - 2, top, 4, depth);
  // Keep the landscape brighter than the concrete.
  context.clip(wall, 'evenodd');
  context.fillStyle = 'rgba(20,26,32,.16)';
  context.fillRect(0, 0, 1774, 760);
  context.restore();
}

// Both close-ups follow the seated figure when the desk moves in the house.
const workSeat = { x: 1089, floor: 733 };
function deskPose(poses) {
  return [poses, 205, 94, 213, 328, workSeat.x, workSeat.floor, 150];
}

function drawResident(scene, pose, opacity, asleep = false) {
  const [sprite, sx, sy, sw, sh, x, floor, height] = pose;
  const width = height * sw / sh;
  scene.save();
  if (!asleep) {
    scene.globalAlpha = opacity * .22;
    scene.fillStyle = '#231c15';
    scene.beginPath();
    scene.ellipse(x, floor - 1, width * .4, 2, 0, 0, 2 * Math.PI);
    scene.fill();
  }
  scene.globalAlpha = opacity * .94;
  scene.drawImage(sprite, sx, sy, sw, sh, x - width / 2, floor - height, width, height);
  scene.restore();
}

function skylight(context, source, night, strength) {
  if (!strength) return;
  const { left, top, width, depth, panes } = rooflight;
  const slope = (left + width / 2 - source.x) / (top - source.y);
  const offset = slope * depth;
  // Each reveal clips the incoming light to the clear width of its pane.
  context.save();
  context.transform(1, 0, slope, 1, left, top + depth);
  context.beginPath();
  for (let i = 0; i < panes; i++) {
    const start = i * width / panes + 2 + Math.max(0, offset);
    const end = (i + 1) * width / panes - 2 + Math.min(0, offset);
    if (end > start) context.rect(start, 0, end - start, 420);
  }
  context.restore();

  // A single gradient in room coordinates keeps all five panes the same colour.
  context.save();
  context.clip(wall, 'evenodd');
  context.globalCompositeOperation = night ? 'lighter' : 'overlay';
  context.globalAlpha = strength * (night ? .46 : .9);
  const shaft = context.createLinearGradient(0, top + depth, 0, 751);
  shaft.addColorStop(0, night ? '#b2cef0' : '#fff7cb');
  shaft.addColorStop(1, night ? '#6984aa' : '#ffd377');
  context.fillStyle = shaft;
  context.fill();
  context.restore();
}

function createHouse() {
  const shell = document.querySelector('.studio');
  const chair = document.querySelector('#chair');
  const poses = silhouette(document.querySelector('#routine'));
  const reader = silhouette(document.querySelector('#reader'));
  const bed = silhouette(document.querySelector('#sleep'), true);
  const canvas = document.querySelector('#house');
  const scene = canvas.getContext('2d');
  const desk = document.querySelector('#desk').getContext('2d');
  const library = document.querySelector('#library')?.getContext('2d');
  // Replace the translucent paper grain on each frame.
  desk.globalCompositeOperation = 'copy';
  if (library) library.globalCompositeOperation = 'copy';
  const light = layer(canvas.width, canvas.height);

  const home = layer(canvas.width, canvas.height);
  drawStudio(home, shell);

  // Each sprite is anchored at its horizontal centre and contact surface.
  const coffee = [poses, 45, 14, 96, 409, 201, 733, 172];
  const atDesk = deskPose(poses);
  const browsing = [poses, 455, 15, 141, 407, 1387, 658, 171];
  const reading = [reader, 22, 42, 312, 317, 599, 752, 105];
  const sleeping = [bed, 0, 46, 543, 89, 1578, 626, 35];
  const routine = [
    [0, sleeping], [5.75, coffee], [8.25, atDesk], [11.75, browsing],
    [13.25, atDesk], [17.75, coffee], [19, reading], [22.75, sleeping],
  ];

  function render(hour, sun, moon, dark, playing) {
    const index = routine.findLastIndex(([start]) => hour >= start);
    const [start, pose] = routine[index];
    const distance = Math.min(start ? hour - start : 1, (routine[index + 1]?.[0] ?? 25) - hour);
    const opacity = playing ? smooth(0, .26, distance) : 1;
    scene.globalCompositeOperation = 'copy';
    scene.drawImage(home.canvas, 0, 0);
    scene.globalCompositeOperation = 'source-over';
    // Keep the empty chair in place as the seated silhouette fades away.
    scene.globalAlpha = pose === atDesk ? 1 - opacity : 1;
    scene.drawImage(chair, workSeat.x - 70, workSeat.floor - 118, 103, 129);
    scene.globalAlpha = 1;
    skylight(scene, sun, false, smooth(.49, .06, dark));
    drawResident(scene, pose, opacity, pose === sleeping);
    if (dark) ambientLight(hour, dark, moon);
    desk.drawImage(canvas, 235 - workSeat.x, desk.canvas.height - 1 - workSeat.floor);
    library?.drawImage(canvas, -398, -395);
  }

  function pool(x, y, radius, power) {
    const glow = light.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(255,163,78,${power})`);
    glow.addColorStop(1, 'rgba(255,143,62,0)');
    light.fillStyle = glow;
    light.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Each cone starts at the two ends of its shade, including the tilted lamps.
  function lamp(x1, y1, x2, y2, target, surface, width, power) {
    if (!power) return;
    light.save();
    light.globalAlpha = power;
    pool((x1 + x2) / 2, (y1 + y2) / 2 + 8, (x2 - x1) * 2, .45);
    pool(target, surface - 20, width * 1.5, .64);
    const cone = light.createLinearGradient(0, Math.min(y1, y2), 0, surface);
    cone.addColorStop(0, 'rgba(255,166,107,.105)');
    cone.addColorStop(1, 'rgba(255,138,60,0)');
    light.fillStyle = cone;
    for (let i = 0; i < 16; i++) {
      const spread = width * (.4 + i * .06);
      light.beginPath();
      light.moveTo(x1, y1);
      light.lineTo(x2, y2);
      light.lineTo(target + spread, surface);
      light.lineTo(target - spread, surface);
      light.fill();
    }
    light.translate(target, surface);
    light.scale(1, .23);
    pool(0, 0, width, .68);
    light.restore();
  }

  function ambientLight(hour, dark, moon) {
    const warmth = 4 * dark * (1 - dark);
    light.globalCompositeOperation = 'source-over';
    light.fillStyle = `rgb(${255 - 202 * dark + 40 * warmth},${255 - 183 * dark},${255 - 151 * dark - 32 * warmth})`;
    light.fillRect(0, 0, canvas.width, canvas.height);
    light.globalCompositeOperation = 'lighter';
    const awake = smooth(5.35, 6, hour) * smooth(23.1, 22.45, hour);
    const evening = smooth(18.5, 19.5, hour);
    // Reflected sky light follows the garden, mountain and kitchen windows.
    light.save();
    light.globalAlpha = dark;
    const skyLight = light.createLinearGradient(0, 364, 0, 701);
    skyLight.addColorStop(0, '#081626');
    skyLight.addColorStop(.62, '#293950');
    skyLight.addColorStop(1, '#0c131c');
    light.fillStyle = skyLight;
    light.fill(windows);
    light.restore();
    light.save();
    light.clip(wall, 'evenodd');
    lamp(217, 509, 277, 509, 247, 652, 122, dark * awake * (.95 - .57 * evening));
    light.restore();
    light.save();
    light.clip(interior);
    lamp(509, 650, 531, 641, 599, 720, 97, dark * awake * (.5 + .5 * evening));
    lamp(1177, 580, 1199, 588, 1114, 652, 72, dark * awake * (.9 - .48 * evening));
    light.restore();
    skylight(light, moon, true, smooth(.54, .96, dark));
    scene.globalCompositeOperation = 'multiply';
    scene.drawImage(light.canvas, 0, 0);
    scene.globalCompositeOperation = 'destination-in';
    scene.drawImage(home.canvas, 0, 0);
    scene.globalCompositeOperation = 'source-over';
  }

  return render;
}
