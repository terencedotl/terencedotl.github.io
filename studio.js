const drawing = document.querySelector('.section-drawing');
const time = document.querySelector('#time');
const hour = document.querySelector('#hour');
const play = document.querySelector('#play');
const icon = document.querySelector('.clock use');
const orbit = document.querySelector('#orbit');
const orbitLength = orbit.getTotalLength();
const sun = document.querySelector('#sun');
const moon = document.querySelector('#moon');
const stars = document.querySelector('#stars');
const clocks = document.querySelectorAll('figcaption time');
const demos = document.querySelectorAll('button[aria-controls]');
const trim = document.querySelector('#trim');
const imageStatus = document.querySelector('#image-status');
const copies = document.querySelector('.copies');
const steps = document.querySelectorAll('.steps button');
const readings = document.querySelectorAll('.readings dd');
const meter = document.querySelector('meter');
const usage = document.querySelector('#usage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const minutesPerDay = Number(time.max);
const cycleDuration = 48000;
let minutes = time.valueAsNumber;
let playing = false;
let frame;
let lastTick;
let renderHouse;

const example = [
  { hour: 9, input: 3120, output: 165, elapsed: 4, context: 4560 },
  { hour: 14, input: 7940, output: 638, elapsed: 17, context: 6230 },
  { hour: 17, input: 14520, output: 864, elapsed: 29, context: 8240 },
];
let activeStep = -1;

function showMessage(container, index) {
  for (const message of container.children) {
    message.style.visibility = message === container.children[index] ? 'visible' : 'hidden';
  }
}

function showStep(index) {
  if (index === activeStep) return;
  activeStep = index;
  const { input, output, elapsed, context } = example[index];
  copies.classList.toggle('trimmed', index === 1);
  showMessage(trim, index === 1 ? 1 : 0);
  showMessage(imageStatus, index);
  steps.forEach((step, i) => step.setAttribute('aria-pressed', String(i === index)));
  readings[0].textContent = input.toLocaleString('en-US');
  readings[1].textContent = output.toLocaleString('en-US');
  readings[2].textContent = elapsed + 's';
  usage.textContent = `${context.toLocaleString('en-US')} / ${meter.max.toLocaleString('en-US')}`;
  meter.value = context;
}

// Warm paper, late sunlight, blue hour and midnight. Keep the text legible during twilight.
const sky = [[244, 242, 235], [247, 223, 192], [233, 173, 136], [88, 90, 121], [19, 33, 54]];
let lastShade;
function atmosphere(dark) {
  const shade = Math.round(dark * 160);
  if (shade === lastShade) return;
  lastShade = shade;
  const i = Math.min(3, Math.floor(shade / 40));
  const mix = shade / 40 - i;
  const rgb = sky[i].map((n, j) => Math.round(n + (sky[i + 1][j] - n) * mix));
  const root = document.documentElement;
  root.style.setProperty('--sky', `rgb(${rgb.join(',')})`);
  root.dataset.sky = shade < 49 ? 'day' : shade < 109 ? 'dusk' : shade < 132 ? 'night' : 'midnight';
  stars.setAttribute('opacity', smooth(.62, 1, dark));
}

function celestial(body, position, opacity) {
  const point = orbit.getPointAtLength(Math.max(0, Math.min(1, position)) * orbitLength);
  body.setAttribute('transform', `translate(${point.x} ${point.y})`);
  body.setAttribute('opacity', opacity);
  body.style.visibility = opacity > .01 ? 'visible' : 'hidden';
  return point;
}

function render() {
  const h = minutes % minutesPerDay / 60;
  const daylight = smooth(5.5, 6.5, h) * smooth(18.5, 17.5, h);
  const dark = 1 - smooth(4.5, 7.5, h) * smooth(19.5, 16.5, h);
  atmosphere(dark);
  const sunPoint = celestial(sun, (h - 6) / 12, daylight);
  const moonPoint = celestial(moon, (h < 12 ? h + 6 : h - 18) / 12, 1 - daylight);
  renderHouse?.(h, sunPoint, moonPoint, dark, playing);

  const value = Math.floor(minutes / time.step) * time.step;
  if (value !== time.valueAsNumber) time.value = value;
  time.style.setProperty('--progress', `${value / minutesPerDay * 100}%`);
  const label = [Math.floor(value / 60) % 24, value % 60].map(n => String(n).padStart(2, '0')).join(':');
  if (hour.textContent !== label) {
    hour.textContent = label;
    for (const clock of clocks) clock.textContent = label;
    time.setAttribute('aria-valuetext', label);
    icon.setAttribute('href', daylight >= .5 ? '#day' : '#night');
  }
  // The task starts each morning. Its completed result lasts through midnight.
  showStep(h < 6 || h >= 17 ? 2 : h < 12 ? 0 : 1);
}

function tick(now) {
  if (lastTick === undefined) lastTick = now;
  const delta = now - lastTick;
  if (delta >= 1000 / 32) {
    minutes = (minutes + delta * minutesPerDay / cycleDuration) % minutesPerDay;
    lastTick = now;
    render();
  }
  frame = requestAnimationFrame(tick);
}

const visible = new Set();
function syncPlayback() {
  cancelAnimationFrame(frame);
  lastTick = undefined;
  if (playing && visible.size && !document.hidden) frame = requestAnimationFrame(tick);
}

function setPlaying(enabled) {
  playing = enabled;
  play.classList.toggle('playing', playing);
  play.title = playing ? 'Pause day and night' : 'Play day and night';
  play.setAttribute('aria-label', play.title);
  syncPlayback();
}

function seek(value) {
  if (playing) setPlaying(false);
  minutes = value;
  render();
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  syncPlayback();
});
for (const element of document.querySelectorAll('.section-drawing, .daylight, figure, .demo')) observer.observe(element);
document.addEventListener('visibilitychange', syncPlayback);
reduced.addEventListener('change', event => { if (event.matches) seek(minutes); });

play.addEventListener('click', () => playing ? seek(minutes) : setPlaying(true));
time.addEventListener('focus', () => seek(minutes));
time.addEventListener('pointerdown', () => seek(minutes));
time.addEventListener('input', () => seek(time.valueAsNumber));
const path = document.querySelector('.sun-path');
path.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  seek(minutes);
  path.setPointerCapture(event.pointerId);
  const start = minutes;
  const rate = minutesPerDay / 2 / orbit.getBoundingClientRect().width;
  path.onpointermove = move => {
    if (move.pointerId !== event.pointerId) return;
    const next = start + (move.clientX - event.clientX) * rate;
    seek((Math.round(next / time.step) * time.step + minutesPerDay) % minutesPerDay);
  };
});
path.addEventListener('lostpointercapture', () => { path.onpointermove = null; });

for (const button of demos) {
  button.hidden = false;
  button.addEventListener('click', () => {
    seek(minutes);
    for (const trigger of demos) {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const open = trigger === button && panel.hidden;
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    }
    document.querySelector('.demo:not([hidden])')?.scrollIntoView({ block: 'nearest' });
  });
}
trim.addEventListener('click', () => seek(example[activeStep === 1 ? 2 : 1].hour * 60));
steps.forEach((step, i) => step.addEventListener('click', () => seek(example[i].hour * 60)));

for (let i = 1; i <= 68; i++) {
  const star = document.createElementNS(stars.namespaceURI, 'circle');
  star.setAttribute('cx', i * 773 % 1766);
  star.setAttribute('cy', (i * i * 137 % 277) - 64);
  star.setAttribute('r', i % 7 === 0 ? 2.5 : 1.4);
  star.setAttribute('opacity', .4 + (i % 5) / 9);
  stars.append(star);
}

async function start() {
  render();
  try {
    await Promise.all([...drawing.querySelectorAll('img')].map(image => image.decode()));
  } catch {
    // Keep the static views and usable demos if an illustration fails to load.
    return;
  }
  renderHouse = createHouse();
  render();
  document.querySelectorAll('.studio, figure.scene img').forEach(image => { image.hidden = true; });
  document.querySelectorAll('.section-drawing canvas, figure.scene canvas, figure.scene figcaption, .daylight').forEach(element => { element.hidden = false; });
  drawing.classList.add('interactive');
  setPlaying(!reduced.matches && !location.hash && minutes === Number(time.defaultValue));
}
start();
