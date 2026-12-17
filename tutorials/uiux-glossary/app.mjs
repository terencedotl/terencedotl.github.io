import { readHandbook, searchTopics } from './handbook.mjs'
import { icon, topicIcons, termIcon } from './icons.mjs'
import { demos, featuredDemos } from './demos.mjs'

const $ = selector => document.querySelector(selector)
const search = $('#search')
const catalog = $('#catalog')
const drawer = $('#drawer')
const reader = $('#reader')
const content = $('#content')
const nav = $('nav')
const playground = $('#playground')
const theme = $('#theme')

theme.value = document.documentElement.dataset.theme
theme.onchange = () => {
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem('uiux-glossary:theme', theme.value) } catch { /* Keep the selection for this page. */ }
}

function element(tag, text, lang) {
  const node = document.createElement(tag)
  node.textContent = text
  if (lang) node.lang = lang
  return node
}

document.querySelectorAll('[data-icon]').forEach(node => {
  node.innerHTML = icon(node.dataset.icon)
})

function showDetails(term, title) {
  $('#context').textContent = title
  $('#context').lang = 'zh-CN'
  const heading = element('h2', term.zh, 'zh-CN')
  heading.id = 'reader-title'
  content.replaceChildren(heading, element('h3', term.en), element('p', term.definition, 'zh-CN'))
  if (demos[term.en]) {
    const stage = element('div')
    stage.className = 'stage'
    content.append(stage)
    demos[term.en](stage)
  }
  reader.showModal()
}

function showHandbook({ title, subtitle, note, appendix }) {
  $('#context').textContent = 'Handbook'
  $('#context').lang = 'en'
  const heading = element('h2', title, 'zh-CN')
  heading.id = 'reader-title'
  content.replaceChildren(heading, element('blockquote', subtitle, 'zh-CN'), element('p', note, 'zh-CN'))
  for (const part of appendix.split(/^### /m)) {
    const [label, ...text] = part.trim().split('\n')
    content.append(element('h3', label, 'zh-CN'), element('p', text.join('\n').trim(), 'zh-CN'))
  }
  reader.showModal()
}

function setupPlayground(terms) {
  const featured = Object.entries(featuredDemos).map(([en, render]) => {
    const { zh, definition } = terms.find(term => term.en === en)
    const description = element('div')
    const name = element('h2', en)
    if (en.length > 15) name.className = 'long'
    description.append(name, element('h3', zh, 'zh-CN'), element('p', definition, 'zh-CN'))
    $('#feature').append(description)
    return { description, render }
  })
  let active = 0
  function show(index) {
    active = (index + featured.length) % featured.length
    featured.forEach(({ description }, i) => description.classList.toggle('active', i === active))
    $('#steps').innerHTML = featured.map((_, i) => active === i ? '<b></b>' : '<i></i>').join('')
    featured[active].render($('#stage'))
  }
  $('#previous').onclick = () => show(active - 1)
  $('#next').onclick = () => show(active + 1)
  show(0)
}

function card(term, topic, i, j) {
  const button = element('button')
  button.className = 'term'
  button.setAttribute('aria-haspopup', 'dialog')
  const badge = element('span')
  badge.className = 'badge'
  badge.innerHTML = icon(termIcon(i, j))
  const open = element('span')
  open.className = 'open'
  open.innerHTML = demos[term.en] ? icon('game') + 'Demo' : icon('open')
  if (demos[term.en]) open.classList.add('demo')
  const name = element('span')
  name.className = 'name'
  name.append(element('strong', term.zh, 'zh-CN'), element('span', term.en))
  button.append(badge, open, name, element('span', term.definition, 'zh-CN'))
  button.onclick = () => showDetails(term, topic.title)
  return button
}

function setupCatalog(topics) {
  const terms = topics.flatMap(topic => topic.terms)
  setupPlayground(terms)
  const cards = new Map()
  topics.forEach((topic, i) => topic.terms.forEach((term, j) => {
    cards.set(term, card(term, topic, i, j))
  }))

  let selected = 0
  const filters = [{ title: 'All terms', terms }, ...topics].map(({ title, terms }, index) => {
    const button = element('button')
    button.innerHTML = icon(index ? topicIcons[index - 1] : 'grid')
    button.append(element('span', title, index ? 'zh-CN' : 'en'), element('small', terms.length))
    button.onclick = () => select(index)
    $('#topics').append(button)
    return button
  })

  function select(index) {
    selected = index
    if (drawer.open) drawer.close()
    search.value = ''
    render()
    if (matchMedia('(max-width: 900px)').matches) catalog.focus({ preventScroll: true })
  }

  function render() {
    const query = search.value.trim()
    const visible = query ? searchTopics(topics, query) : selected ? [topics[selected - 1]] : topics
    const count = visible.reduce((total, topic) => total + topic.terms.length, 0)
    const all = !query && !selected
    playground.hidden = !all
    $('#clear').hidden = !search.value
    $('kbd').hidden = !!search.value
    $('.views').hidden = !count
    $('.empty').hidden = !!count
    filters.forEach((button, i) => button.setAttribute('aria-current', String(i === (query ? 0 : selected))))

    const summary = $('#summary')
    summary.replaceChildren()
    const entries = $('#entries')
    entries.replaceChildren()
    if (query) summary.textContent = count === 1 ? '1 result' : count + ' results'
    visible.forEach((topic, i) => {
      const heading = !i && !query ? summary : element('h2')
      heading.append(element('span', topic.title, 'zh-CN'),
        element('small', topic.terms.length === 1 ? '1 term' : topic.terms.length + ' terms'))
      if (heading !== summary) entries.append(heading)
      const grid = element('div')
      grid.className = 'terms'
      grid.append(...topic.terms.map(term => cards.get(term)))
      entries.append(grid)
    })
    window.scrollTo(0, 0)
  }

  search.oninput = render
  $('#clear').onclick = () => {
    search.value = ''
    render()
    search.focus()
  }
  $('#reset').onclick = () => {
    select(0)
    search.focus()
  }
  render()
}

$('#menu').onclick = () => {
  drawer.append(nav)
  drawer.showModal()
}
$('#close-nav').onclick = () => drawer.close()
drawer.onclose = () => $('aside').append(nav)
matchMedia('(max-width: 900px)').onchange = () => drawer.close()
$('#dismiss').onclick = () => reader.close()
reader.onclose = () => {
  reader.scrollTop = 0
  content.replaceChildren()
}
document.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return
  if (event.key === '/' && document.activeElement !== search) {
    event.preventDefault()
    search.focus()
  } else if (event.key === 'Escape' && document.activeElement === search) {
    $('#clear').click()
  }
})
const views = document.querySelectorAll('.views button')
views.forEach(view => {
  view.onclick = () => {
    views.forEach(button => button.setAttribute('aria-pressed', String(view === button)))
    catalog.classList.toggle('list', view.dataset.icon === 'list')
  }
})

try {
  const response = await fetch('./handbook.md')
  if (!response.ok) throw new Error('Handbook returned ' + response.status)
  const handbook = readHandbook(await response.text())
  $('#about').onclick = () => showHandbook(handbook)
  setupCatalog(handbook.topics)
} catch (error) {
  $('#error').hidden = false
  console.error(error)
}
