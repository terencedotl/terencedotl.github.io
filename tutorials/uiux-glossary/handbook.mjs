export function readHandbook(markdown) {
  const [intro, ...sections] = markdown.trim().split(/^## /m)
  const appendix = sections.pop().replace(/^(?:```(?:text)?|---)\n/gm, '')
  const topics = sections.slice(1).map(section => {
    const [heading, table] = section.split('| --- | --- | --- |')
    const title = heading.split('\n')[0].replace(/^\d+ /, '')
    const terms = table.trim().split('\n').filter(line => line.startsWith('|')).map(line => {
      const [zh, en, definition] = line.slice(1, -1).split('|').map(value => value.trim())
      return { zh, en, definition }
    })
    return { title, terms }
  })
  const [, title, subtitle, note] = intro.match(/^# (.+)\n\n> (.+)\n\n(.+)/m)
  return { title, subtitle, note, topics, appendix }
}

export function searchTopics(topics, query) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return topics.map(({ title, terms }) => ({
    title,
    terms: terms.filter(({ zh, en, definition }) => {
      const text = [zh, en, definition].join(' ').toLowerCase()
      return words.every(word => text.includes(word))
    }),
  })).filter(topic => topic.terms.length)
}
