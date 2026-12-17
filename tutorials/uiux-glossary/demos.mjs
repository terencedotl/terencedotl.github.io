import { icon } from './icons.mjs'

export const featuredDemos = {
  'Touch Slop': touchSlop,
  'Concentric Corner Radii': corners,
  'Hysteresis': hysteresis,
  'Spring Animation': spring,
  'Visual Pop-out / Salience': popOut,
  'Dynamic Type / Text Scaling': textSize,
}

export const demos = {
  ...featuredDemos,
  'Roving Tabindex': toolbar,
  'Finite State Machine (FSM)': workflow,
  'Natural Mapping': lights,
  'Progressive Disclosure': receipt,
  "Fitts's Law": target,
  'Diff Review': review,
  'Undo over Confirmation': undo,
  'Container Queries': container,
}

// Measure displacement from the actual press, even if it starts off center.
export function dragState(x, y, dragging) {
  const distance = Math.hypot(x, y)
  return { distance, dragging: dragging || distance > 80 }
}

function touchSlop(stage) {
  stage.innerHTML = `
    <div class="area">
      <div class="ring"><span>80 px</span></div>
      <button class="token" aria-label="Drag or use the arrow keys to cross the ring. Press Enter to release.">
        <img src="bloom.svg" alt="" draggable="false">${icon('touch')}
      </button>
      <span class="marker"></span>
    </div>
    <div class="hint" role="status">Drag the shape past the ring</div>`
  const token = stage.querySelector('.token')
  const marker = stage.querySelector('.marker')
  const hint = stage.querySelector('.hint')
  const area = stage.querySelector('.area')
  let start, x = 0, y = 0, dragging = false

  function move(dx, dy) {
    x = dx
    y = dy
    const state = dragState(x, y, dragging)
    dragging = state.dragging
    const position = x + 'px ' + y + 'px'
    marker.style.translate = position
    token.style.translate = dragging ? position : ''
    area.classList.toggle('dragging', dragging)
    area.classList.add('pressed')
    hint.textContent = (dragging ? 'Dragging' : 'Inside threshold') + ' · ' + Math.ceil(state.distance) + ' px'
  }

  function release(cancelled = false) {
    hint.textContent = cancelled ? 'Cancelled' : dragging ? 'Drag completed' : 'Tap detected'
    start = undefined
    dragging = false
    x = y = 0
    area.classList.remove('dragging', 'pressed')
    token.style.translate = ''
  }

  token.onpointerdown = event => {
    if (start || event.button !== 0) return
    start = event
    token.setPointerCapture(event.pointerId)
    move(0, 0)
  }
  token.onpointermove = event => {
    if (event.pointerId === start?.pointerId) move(event.clientX - start.clientX, event.clientY - start.clientY)
  }
  token.onpointerup = event => {
    if (event.pointerId !== start?.pointerId) return
    move(event.clientX - start.clientX, event.clientY - start.clientY)
    release()
  }
  token.onlostpointercapture = () => { if (start) release(true) }
  token.onfocus = () => {
    if (token.matches(':focus-visible')) hint.textContent = 'Use arrows · Enter to release'
  }
  token.onkeydown = event => {
    if (start) return
    const step = event.shiftKey ? 1 : 10
    switch (event.key) {
      case 'ArrowRight': move(Math.min(100, x + step), y); break
      case 'ArrowLeft': move(Math.max(-100, x - step), y); break
      case 'ArrowUp': move(x, Math.max(-90, y - step)); break
      case 'ArrowDown': move(x, Math.min(90, y + step)); break
      case 'Escape':
        if (!area.classList.contains('pressed')) return
        release(true)
        break
      default: return
    }
    event.preventDefault()
  }
  token.onclick = event => { if (event.detail === 0 && !start) release() }
  token.onblur = () => { if (!start && area.classList.contains('pressed')) release(true) }
}

function slider(stage, picture, label, min, max, initial, change) {
  stage.innerHTML = `<div class="sample">${picture}</div>
    <label class="adjust">${label}<input type="range" min="${min}" max="${max}" value="${initial}">
      <output></output></label>`
  const input = stage.querySelector('input')
  const output = stage.querySelector('output')
  input.oninput = () => {
    output.textContent = change(input.valueAsNumber)
    input.setAttribute('aria-valuetext', output.textContent)
  }
  input.oninput()
}

function corners(stage) {
  slider(stage, '<span>Outer radius 64 px</span><div class="outer"><div class="inner"></div></div>', 'Spacing', 4, 52, 18, gap => {
    const outer = stage.querySelector('.outer')
    outer.style.padding = gap + 'px'
    const inner = outer.firstElementChild
    inner.style.borderRadius = 64 - gap + 'px'
    inner.textContent = 'Inner ' + (64 - gap) + ' px'
    return gap + ' px'
  })
}

function hysteresis(stage) {
  let on = false
  slider(stage, '<div class="signal"></div><p>On at 65 · Off at 35</p>', 'Level', 0, 100, 45, value => {
    if (value >= 65) on = true
    if (value <= 35) on = false
    const signal = stage.querySelector('.signal')
    signal.classList.toggle('on', on)
    signal.textContent = on ? 'On' : 'Off'
    return value
  })
}

function spring(stage) {
  stage.innerHTML = `<div class="track"><img src="bloom.svg" alt=""></div>
    <button class="filled">Spring across</button>`
  const track = stage.querySelector('.track')
  stage.querySelector('button').onclick = () => track.classList.toggle('end')
}

function popOut(stage) {
  stage.innerHTML = `<div class="dots">${'<i></i>'.repeat(28)}</div>
    <button class="filled">Remove highlight</button>`
  const button = stage.querySelector('button')
  button.onclick = () => {
    const uniform = stage.querySelector('.dots').classList.toggle('uniform')
    button.textContent = uniform ? 'Highlight one' : 'Remove highlight'
  }
}

function textSize(stage) {
  slider(stage, '<strong class="text-sample">Design for everyone</strong>', 'Text size', 16, 42, 28, size => {
    stage.querySelector('.text-sample').style.fontSize = size + 'px'
    return size + ' px'
  })
}

function toolbar(stage) {
  stage.innerHTML = `
    <p>Use ← and → to move focus</p>
    <div class="switches" role="toolbar" aria-label="Text alignment">
      ${['Left', 'Center', 'Right'].map((label, i) =>
        `<button tabindex="${i ? -1 : 0}" aria-pressed="${i === 0}">${label}</button>`).join('')}
    </div>
    <p class="alignment">Type sample</p>`
  const buttons = [...stage.querySelectorAll('button')]
  buttons.forEach((button, i) => {
    button.onfocus = () => {
      for (const item of buttons) item.tabIndex = item === button ? 0 : -1
    }
    button.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      buttons.at((i + step) % buttons.length).focus()
    }
    button.onclick = () => {
      stage.querySelector('.alignment').style.textAlign = button.textContent.toLowerCase()
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button))
    }
  })
}

function workflow(stage) {
  stage.innerHTML = '<strong class="sample" role="status"></strong><button class="filled"></button>'
  const states = [['Draft', 'Submit'], ['In review', 'Approve'], ['Approved', 'New draft']]
  const button = stage.querySelector('button')
  let index = 0
  function render() {
    const [state, action] = states[index]
    stage.querySelector('strong').textContent = state
    button.textContent = action
  }
  button.onclick = () => {
    index = (index + 1) % states.length
    render()
  }
  render()
}

function lights(stage) {
  stage.innerHTML = `<div class="switches lights">
    ${['Left', 'Middle', 'Right'].map(position =>
      `<button aria-label="${position} light" aria-pressed="false">Off</button>`).join('')}
    </div>`
  for (const button of stage.querySelectorAll('button')) {
    button.onclick = () => {
      const on = button.getAttribute('aria-pressed') === 'false'
      button.setAttribute('aria-pressed', String(on))
      button.textContent = on ? 'On' : 'Off'
    }
  }
}

function receipt(stage) {
  stage.innerHTML = `<div class="receipt">
    <strong>Order total · $42</strong>
    <details><summary>Price breakdown</summary>Items · $38<br>Delivery · $4</details>
  </div>`
}

function target(stage) {
  let hits = 0
  slider(stage, '<button class="target" aria-label="Hit target"></button><span role="status">0 hits</span>',
    'Target size', 44, 116, 72, size => {
      stage.querySelector('button').style.width = size + 'px'
      return size + ' px'
    })
  stage.querySelector('button').onclick = () => {
    hits++
    stage.querySelector('span').textContent = hits === 1 ? '1 hit' : hits + ' hits'
  }
}

function review(stage) {
  stage.innerHTML = `
    <div class="sample"><del>Click to save your changes</del><ins>Save changes</ins></div>
    <div class="switches"><button>Accept</button><button>Reject</button></div>`
  const [accept, reject] = stage.querySelectorAll('button')
  function decide(tag) {
    stage.querySelector('.sample').textContent = stage.querySelector(tag).textContent
    stage.querySelector('.switches').innerHTML = '<button>Review again</button>'
    stage.querySelector('button').onclick = () => {
      review(stage)
      stage.querySelector('button').focus()
    }
    stage.querySelector('button').focus()
  }
  accept.onclick = () => decide('ins')
  reject.onclick = () => decide('del')
}

function undo(stage) {
  stage.innerHTML = '<div class="sample" role="status">Design draft</div><button class="filled">Remove</button>'
  const button = stage.querySelector('button')
  let removed = false
  button.onclick = () => {
    removed = !removed
    stage.querySelector('.sample').textContent = removed ? 'Draft removed' : 'Design draft'
    button.textContent = removed ? 'Undo' : 'Remove'
  }
}

function container(stage) {
  slider(stage, '<div class="resize"><div><img src="mark.svg" alt="">Glossary</div></div>',
    'Width', 40, 100, 90, width => {
      stage.querySelector('.resize').style.width = width + '%'
      return width + '%'
    })
}
