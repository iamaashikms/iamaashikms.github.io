const { sources } = window.SKILL_DATA
const { skills, select } = window.skillGraph
const make = (tag, cls, text) =>{
    const e = document.createElement(tag)
    if(cls) e.className = cls
    if(text != null) e.textContent = text
    return e
}

/*===== SKILLS UNDER EACH JOB AND PROJECT =====*/
const openGraph = selection =>{
    document.getElementById('skills').scrollIntoView()
    select(selection)
}
document.querySelectorAll('[data-skills]').forEach(box =>{
    const id = box.dataset.skills
    const used = skills.filter(s => s.sources.includes(id)).sort((a, b) => b.level - a.level)
    const shown = used.length > 8 ? used.slice(0, 7) : used
    shown.forEach(s =>{
        const b = make('button', 'tag'), dot = make('span', 'dot')
        b.type = 'button'
        dot.style.background = s.color
        b.append(dot, s.name)
        b.addEventListener('click', () => openGraph({ type: 'node', value: s }))
        box.append(b)
    })
    if(used.length > shown.length){
        const all = make('button', 'tag tag--all', `See all ${used.length} skills`)
        all.type = 'button'
        all.addEventListener('click', () => openGraph({ type: 'source', value: id }))
        box.append(all)
    }
})

/*===== TIMELINE =====*/
const timeline = document.getElementById('timeline')
const month = text => { const [y, m] = text.split('-').map(Number); return y + (m - 1) / 12 }
const today = new Date(), now = today.getFullYear() + today.getMonth() / 12
const dated = Object.entries(sources).filter(([, s]) => s.from).sort((a, b) => month(b[1].from) - month(a[1].from))
const first = Math.floor(Math.min(...dated.map(([, s]) => month(s.from)))), last = Math.ceil(now + .01)
const percent = value => (value - first) / (last - first) * 100

const years = make('div', 'timeline__years'), scale = make('div', 'timeline__scale')
for(let y = first; y < last; y++){
    const label = make('span', '', y)
    label.style.left = percent(y) + '%'
    scale.append(label)
}
years.append(scale)
timeline.append(years)
dated.forEach(([id, s]) =>{
    const row = make('a', 'timeline__row'), track = make('span', 'timeline__track')
    const bar = make('span', 'timeline__bar' + (s.type === 'study' ? ' timeline__bar--study' : ''))
    row.href = '#' + id
    row.title = `${s.role}, ${s.when}`
    // an end month counts in full
    const end = s.to ? month(s.to) + 1 / 12 : now + 1 / 12
    bar.style.left = percent(month(s.from)) + '%'
    bar.style.width = percent(end) - percent(month(s.from)) + '%'
    track.append(bar)
    row.append(make('span', 'timeline__name', s.name), track)
    timeline.append(row)
})
timeline.append(make('p', 'timeline__note', 'Solid bars are work, outlined bars are study.'))

/*===== CURRENT SECTION IN THE HEADER =====*/
const links = [...document.querySelectorAll('.header__links a')]
const markCurrent = () =>{
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    const passed = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top < window.innerHeight * .4)
    const current = atEnd ? links[links.length - 1] : passed[passed.length - 1]
    links.forEach(a => a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
}
window.addEventListener('scroll', markCurrent, { passive: true })
markCurrent()

/*===== CONTACT FORM =====*/
// The site has no server, so the message is handed to the visitor's mail app
const contactForm = document.getElementById('contact-form')

contactForm.addEventListener('submit', e =>{
    e.preventDefault()
    const { name, email, message } = Object.fromEntries(new FormData(contactForm))
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`.replace(/\r?\n/g, '\r\n'))
    window.location.href = `${contactForm.action}?subject=${subject}&body=${body}`
})
