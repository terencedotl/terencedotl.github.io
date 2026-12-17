const studio = document.querySelector('.work-view');

async function showDesk() {
  const routine = new Image();
  routine.src = new URL('routine.webp', studio.src);
  try {
    await Promise.all([studio.decode(), routine.decode()]);
  } catch {
    // Keep the house illustration if the seated pose cannot load.
    return;
  }

  // Frame the worktable at 09:00, just above the floor slab.
  const width = 560, height = 378;
  const scene = layer(Math.round(width * devicePixelRatio), Math.round(height * devicePixelRatio));
  scene.scale(scene.canvas.width / width, scene.canvas.height / height);
  scene.translate(315 - workSeat.x, height + 1 - workSeat.floor);
  drawStudio(scene, studio);
  skylight(scene, { x: 913, y: 14 }, false, 1);
  drawResident(scene, deskPose(silhouette(routine)), 1);
  scene.canvas.className = studio.className;
  scene.canvas.setAttribute('aria-hidden', 'true');
  studio.replaceWith(scene.canvas);
}

if (studio.complete && studio.naturalWidth) showDesk();
else studio.addEventListener('load', showDesk, { once: true });
