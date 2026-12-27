/* ===== SKILL GRAPH =====  Draws window.SKILL_DATA (skill-data.js). No libraries needed. */
(() => {
    const data = window.SKILL_DATA, root = document.getElementById('skillgraph');
    if (!data || !root) return;

    const NS = 'http://www.w3.org/2000/svg';
    const $ = s => root.querySelector(s);
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    /* ---- Model ---- */
    const levelOf = sources => {
        const n = t => sources.filter(s => data.sources[s].type === t && !data.sources[s].capped).length;
        const jobs = n('job'), built = n('project') + n('research');
        if (jobs > 1 || (jobs && built)) return 4;
        if (jobs || built > 1) return 3;
        return built || sources.some(s => data.sources[s].capped) ? 2 : 1;
    };
    const center = { kind: 'root', name: data.name, children: [] };
    const nodes = [center], skills = [];
    data.disciplines.forEach(d => {
        const disc = { kind: 'disc', name: d.name, color: d.color, parent: center, children: [] };
        center.children.push(disc); nodes.push(disc);
        Object.entries(d.groups).forEach(([groupName, items]) => {
            const group = { kind: 'group', name: groupName, color: d.color, disc, parent: disc, children: [] };
            disc.children.push(group); nodes.push(group);
            Object.entries(items).forEach(([name, list]) => {
                const courses = list.filter(s => s.startsWith('c:')).map(s => s.slice(2));
                const sources = list.filter(s => !s.startsWith('c:'));
                if (courses.length) sources.push('btech');
                const skill = { kind: 'skill', name, color: d.color, disc, parent: group, children: [], sources, courses, level: levelOf(sources) };
                group.children.push(skill); nodes.push(skill); skills.push(skill);
            });
        });
    });
    const skillsUnder = n => n.kind === 'skill' ? [n] : n.children.flatMap(skillsUnder);

    /* ---- State: one selection at a time ---- */
    let selected = null;                    // {type:'node'|'source'|'level'|'search', value}
    const matches = () => {
        if (!selected) return null;
        const v = selected.value;
        if (selected.type === 'node') return v.kind === 'root' ? null : new Set(skillsUnder(v));
        if (selected.type === 'source') return new Set(skills.filter(s => s.sources.includes(v)));
        if (selected.type === 'level') return new Set(skills.filter(s => s.level === v));
        const q = v.toLowerCase();
        return new Set(skills.filter(s => [s.name, s.parent.name, s.disc.name, ...s.courses, ...s.sources.map(x => data.sources[x].name)].some(t => t.toLowerCase().includes(q))));
    };

    /* ---- Filter chips ---- */
    const chips = [];
    const addChip = (row, label, sel, color) => {
        const b = el('button', 'sg__chip'); b.type = 'button';
        if (color) { const dot = el('span', 'sg__dot'); dot.style.background = color; b.append(dot); }
        b.append(label);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => select(isSame(sel) ? null : sel));
        row.append(b); chips.push([b, sel]);
    };
    const isSame = s => !!(selected && s && s.type === selected.type && s.value === selected.value);
    center.children.forEach(d => addChip($('[data-row=disc]'), d.name, { type: 'node', value: d }, d.color));
    const picker = $('.sg__picker');
    [['Work', ['job', 'research']], ['Projects', ['project']], ['Study', ['study']]].forEach(([label, types]) => {
        const box = el('optgroup'); box.label = label;
        Object.entries(data.sources).filter(([, s]) => types.includes(s.type)).forEach(([id, s]) => { const o = el('option', '', s.name); o.value = id; box.append(o); });
        picker.append(box);
    });
    picker.addEventListener('change', () => select(picker.value ? { type: 'source', value: picker.value } : null));
    [4, 3, 2, 1].forEach(l => addChip($('[data-row=level]'), data.levels[l][0], { type: 'level', value: l }));

    /* ---- Graph ---- */
    const stage = $('.sg__stage'), svg = $('.sg__svg');
    const TAU = Math.PI * 2;
    let W = 0, compact = false, view = { x: 0, y: 0, k: 1 }, world;

    // every skill gets one slot on the circle, plus a small gap between groups
    const layout = (R, ring) => {
        const gap = .7, slots = skills.length + gap * nodes.filter(n => n.kind === 'group').length;
        let slot = 0;
        const place = n => {
            if (n.kind === 'skill') { n.a = slot / slots * TAU - Math.PI / 2; slot++; }
            else {
                n.children.forEach(place);
                n.a = (n.children[0].a + n.children[n.children.length - 1].a) / 2;
                if (n.kind === 'group') slot += gap;
            }
            const r = n.kind === 'root' ? 0 : ring[n.kind];
            n.r = r; n.x = R + r * Math.cos(n.a); n.y = R + r * Math.sin(n.a);
        };
        place(center);
    };
    const linkPath = (n, R) => {
        const p = n.parent, m = (p.r + n.r) / 2, at = (r, a) => `${R + r * Math.cos(a)},${R + r * Math.sin(a)}`;
        return `M${p.x},${p.y}C${at(m, p.a)} ${at(m, n.a)} ${n.x},${n.y}`;
    };

    const draw = () => {
        const width = Math.round(stage.clientWidth);
        if (!width || width === W) return;
        W = width; compact = W < 600;
        const R = W / 2;
        const ring = compact ? { disc: R * .36, group: R * .64, skill: R - 14 }
                             : { disc: R * .21, group: R * .36, skill: R - 142 };
        svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
        svg.replaceChildren();
        world = svgEl('g', {}, svg);
        const links = svgEl('g', { fill: 'none' }, world), dots = svgEl('g', {}, world);

        layout(R, ring);

        nodes.forEach(n => {
            if (n.parent) {
                n.link = svgEl('path', { d: linkPath(n, R), stroke: n.color, class: 'sg__link' }, links);
            }
            const g = svgEl('g', { class: `sg__node sg__node--${n.kind}` }, dots);
            n.size = n.kind === 'root' ? (compact ? 24 : 32) : n.kind === 'disc' ? 9 : n.kind === 'group' ? 6 : 2.5 + n.level * 1.35;
            n.dot = svgEl('circle', { cx: n.x, cy: n.y, r: n.size, fill: n.color || 'var(--ink)' }, g);
            if (n.kind === 'skill' && n.level === 1) { n.dot.setAttribute('fill', '#fff'); n.dot.setAttribute('stroke', n.color); n.dot.setAttribute('stroke-width', 1.75); }
            n.text = svgEl('text', {}, g); n.text.textContent = n.name;
            n.g = g; n.g.__node = n;
        });
        reset(false); paint();
    };

    // Labels and dots keep their size on screen while the graph zooms
    const applyView = () => {
        const k = view.k;
        world.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${k})`);
        stage.classList.toggle('is-zoomed', k > 1.01);
        svg.classList.toggle('hide-skill-labels', compact && k < 1.8);
        svg.classList.toggle('hide-group-labels', compact && k < 1.5);
        const grow = Math.pow(k, .35);
        nodes.forEach(n => {
            n.dot.setAttribute('r', n.size * grow / k);
            if (n.kind === 'skill' && n.level === 1) n.dot.setAttribute('stroke-width', 1.75 / k);
            const t = n.text, away = (n.size * grow + 5) / k;
            if (n.kind === 'root' || n.kind === 'disc') {
                // a dot almost straight up gets its label on the side, clear of its neighbour's
                const side = !compact && n.kind === 'disc' && Math.abs(Math.cos(n.a)) < .3 ? Math.sign(Math.cos(n.a)) || 1 : 0;
                t.setAttribute('x', n.x + side * away);
                t.setAttribute('y', n.kind === 'root' || side ? n.y : n.y + (compact && n.y < W / 2 && n.x <= W / 2 ? -away : away + 9 / k));
                t.style.textAnchor = side ? (side < 0 ? 'end' : 'start') : 'middle';
                t.setAttribute('font-size', (n.kind === 'root' ? (compact ? 11 : 14) : (compact ? 11.5 : 14)) / k);
            } else {
                const deg = n.a * 180 / Math.PI, flip = Math.cos(n.a) < 0;
                t.setAttribute('font-size', (n.kind === 'group' ? 11.5 : 11) / k);
                t.setAttribute('text-anchor', flip ? 'end' : 'start');
                t.setAttribute('transform', `translate(${n.x} ${n.y}) rotate(${flip ? deg + 180 : deg}) translate(${flip ? -away : away} 0)`);
            }
        });
    };
    const setView = (x, y, k) => {
        k = Math.min(6, Math.max(1, k));
        // on phones the labels hang outside the circle, so leave room to reach them
        const room = compact ? 110 * Math.min(1, k - 1) : 0, min = W - W * k - room;
        view = { k, x: Math.min(room, Math.max(min, x)), y: Math.min(room, Math.max(min, y)) };
        applyView();
    };
    const zoomAt = (px, py, factor) => {
        const k = Math.min(6, Math.max(1, view.k * factor)), f = k / view.k;
        setView(px - (px - view.x) * f, py - (py - view.y) * f, k);
    };
    let frame;
    const glide = to => {
        cancelAnimationFrame(frame);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setView(to.x, to.y, to.k);
        const from = { ...view }, start = performance.now();
        const step = now => {
            const t = Math.min(1, (now - start) / 350), e = 1 - Math.pow(1 - t, 3);
            setView(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e, from.k + (to.k - from.k) * e);
            if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
    };
    const reset = smooth => { cancelAnimationFrame(frame); smooth ? glide({ x: 0, y: 0, k: 1 }) : setView(0, 0, 1); };
    const focusOn = n => {
        const list = n.kind === 'skill' ? n.parent.children.concat(n.parent) : [n, ...n.children, ...skillsUnder(n)];
        // skills count from the far end of their label, so names stay in view
        const reach = p => p.kind === 'skill' ? 52 : 0;
        const xs = list.map(p => p.x + Math.cos(p.a) * reach(p)), ys = list.map(p => p.y + Math.sin(p.a) * reach(p));
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const k = Math.min(3.6, Math.max(1.8, W * .9 / Math.max(x1 - x0, y1 - y0)));
        glide({ k, x: W / 2 - (x0 + x1) / 2 * k, y: W / 2 - (y0 + y1) / 2 * k });
    };

    /* ---- Pan, pinch and zoom ---- */
    const pointers = new Map();
    let moved = 0;
    const at = e => { const r = svg.getBoundingClientRect(), s = W / r.width; return { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s }; };
    svg.addEventListener('pointerdown', e => { if (!pointers.size) moved = 0; pointers.set(e.pointerId, at(e)); });
    window.addEventListener('pointermove', e => {
        if (!pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId), now = at(e);
        moved += Math.hypot(now.x - prev.x, now.y - prev.y);
        if (moved > 6) cancelAnimationFrame(frame);
        if (pointers.size === 2) {
            const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
            const before = Math.hypot(prev.x - other.x, prev.y - other.y) || 1;
            zoomAt((now.x + other.x) / 2, (now.y + other.y) / 2, Math.hypot(now.x - other.x, now.y - other.y) / before);
        } else if (view.k > 1.01 && moved > 6) setView(view.x + now.x - prev.x, view.y + now.y - prev.y, view.k);
        pointers.set(e.pointerId, now);
    });
    ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => pointers.delete(e.pointerId)));
    // Plain scrolling still scrolls the page; trackpad pinch (or Ctrl + wheel) zooms
    svg.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const p = at(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * .01)); }, { passive: false });
    let lastScale = 1;                       // Safari on Mac reports trackpad pinches this way
    svg.addEventListener('gesturestart', e => { e.preventDefault(); lastScale = e.scale; });
    svg.addEventListener('gesturechange', e => { e.preventDefault(); if (pointers.size) return; const p = at(e); zoomAt(p.x, p.y, e.scale / lastScale); lastScale = e.scale; });
    svg.addEventListener('click', e => {
        if (moved > 6) return;
        // pick the closest dot, so small dots are still easy to tap
        const direct = e.target.closest('.sg__node'), p = at(e);
        let hit = direct && direct.__node;
        if (!hit) {
            let best = 24;
            nodes.forEach(n => { const d = Math.hypot(n.x * view.k + view.x - p.x, n.y * view.k + view.y - p.y); if (d < best) { best = d; hit = n; } });
        }
        if (!hit || hit.kind === 'root') return select(null);
        select({ type: 'node', value: hit });
    });
    root.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.zoom === 'reset') return select(null);
        const f = b.dataset.zoom === 'in' ? 1.5 : 1 / 1.5, k = Math.min(6, Math.max(1, view.k * f)), r = k / view.k, c = W / 2;
        glide({ k, x: c - (c - view.x) * r, y: c - (c - view.y) * r });
    }));

    /* ---- List view ---- */
    const list = $('.sg__list');
    center.children.forEach(d => {
        const card = el('div', 'sg__card'), h = el('h3', 'sg__card-title', d.name);
        card.style.setProperty('--c', d.color); card.append(h);
        d.children.forEach(g => {
            card.append(el('h4', 'sg__card-group', g.name));
            g.children.forEach(s => {
                const b = el('button', 'sg__row'); b.type = 'button';
                const bar = el('span', 'sg__bar'); bar.setAttribute('aria-hidden', 'true');
                for (let i = 1; i <= 4; i++) bar.append(el('i', i <= s.level ? 'on' : ''));
                b.append(el('span', 'sg__row-name', s.name), el('span', 'sg__row-level', data.levels[s.level][0]), bar);
                b.addEventListener('click', () => select(isSame({ type: 'node', value: s }) ? null : { type: 'node', value: s }));
                card.append(b); s.row = b;
            });
        });
        list.append(card);
    });
    const tabs = [...root.querySelectorAll('[data-view]')];
    tabs.forEach(t => t.addEventListener('click', () => {
        root.dataset.mode = t.dataset.view;
        tabs.forEach(x => x.setAttribute('aria-pressed', x === t));
        draw();
    }));

    /* ---- Details panel ---- */
    const panel = $('.sg__panel');
    const skillChips = arr => {
        const box = el('div', 'sg__tags');
        [...arr].sort((a, b) => b.level - a.level).forEach(s => {
            const b = el('button', 'sg__tag', s.name); b.type = 'button'; b.style.setProperty('--c', s.color);
            b.addEventListener('click', () => select({ type: 'node', value: s }));
            box.append(b);
        });
        return box;
    };
    const showPanel = found => {
        panel.replaceChildren();
        panel.classList.toggle('is-open', !!selected);
        const head = (kicker, title, color) => {
            const k = el('p', 'sg__kicker', kicker); if (color) k.style.color = color;
            panel.append(k, el('h3', 'sg__panel-title', title));
        };
        if (!selected) {
            head('Overview', 'Pick a skill or a project');
            panel.append(el('p', 'sg__muted', 'See where I used it, or what a project took. Bigger dots mean more hands-on use; hollow dots are foundations from study.'));
            return;
        }
        const close = el('button', 'sg__close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Clear selection');
        close.addEventListener('click', () => select(null)); panel.append(close);
        const v = selected.value;
        if (selected.type === 'node' && v.kind === 'skill') {
            head(`${v.disc.name}, ${v.parent.name}`, v.name, v.color);
            const lv = el('p', 'sg__level'); lv.append(el('strong', '', data.levels[v.level][0]), `: ${data.levels[v.level][1].toLowerCase()}`); panel.append(lv);
            const ul = el('ul', 'sg__sources');
            v.sources.forEach(id => {
                const s = data.sources[id], li = el('li'), b = el('button', 'sg__source', s.name); b.type = 'button';
                b.addEventListener('click', () => select({ type: 'source', value: id }));
                li.append(b, el('span', 'sg__muted', id === 'btech' ? v.courses.join(', ') : [s.role, s.when].filter(Boolean).join(', ')));
                ul.append(li);
            });
            panel.append(ul);
        } else if (selected.type === 'node') {
            head(v.kind === 'disc' ? 'Discipline' : v.disc.name, v.name, v.color);
            panel.append(el('p', 'sg__muted', plural(found.size, 'skill')), skillChips(found));
        } else if (selected.type === 'source') {
            const s = data.sources[v];
            head([s.role, s.when].filter(Boolean).join(', '), s.name);
            panel.append(el('p', 'sg__muted', s.text));
            if (s.url) { const a = el('a', 'sg__link-out', 'View on GitHub'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; panel.append(a); }
            panel.append(skillChips(found));
        } else if (selected.type === 'level') {
            head('Level', data.levels[v][0]);
            panel.append(el('p', 'sg__muted', `${data.levels[v][1]}. ${plural(found.size, 'skill')}.`), skillChips(found));
        } else {
            head('Search', `“${v}”`);
            panel.append(el('p', 'sg__muted', found.size ? `${found.size} found` : 'No skill matches. Try a tool, a course or a company.'), skillChips(found));
        }
        panel.scrollTop = 0;
    };

    /* ---- Apply the selection everywhere ---- */
    const paint = () => {
        const found = matches();
        chips.forEach(([b, s]) => b.setAttribute('aria-pressed', isSame(s)));
        skills.forEach(s => { s.row.classList.toggle('is-dim', !!found && !found.has(s)); s.row.classList.toggle('is-on', !!selected && selected.value === s); });
        root.querySelectorAll('.sg__card').forEach(c => c.classList.toggle('is-dim', !c.querySelector('.sg__row:not(.is-dim)')));
        if (world) nodes.forEach(n => {
            const on = !found || n.kind === 'root' || skillsUnder(n).some(s => found.has(s));
            n.g.classList.toggle('is-dim', !on);
            n.g.classList.toggle('is-on', !!selected && selected.value === n);
            if (n.link) { n.link.classList.toggle('is-dim', !on); n.link.classList.toggle('is-lit', !!found && on); }
        });
        return found;
    };
    const search = $('.sg__search');
    function select(sel) {
        selected = sel;
        if (!sel || sel.type !== 'search') search.value = '';
        picker.value = sel && sel.type === 'source' ? sel.value : '';
        showPanel(paint());
        if (!world) return;
        if (sel && sel.type === 'node' && compact) focusOn(sel.value);
        else if (!sel || compact) reset(true);
    }
    search.addEventListener('input', () => { const q = search.value.trim(); select(q ? { type: 'search', value: q } : null); if (!q) search.value = ''; });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && selected) select(null); });

    const count = t => Object.values(data.sources).filter(s => t.includes(s.type)).length;
    document.querySelector('.sg__stats').textContent = `${skills.length} skills from ${count(['job', 'research'])} roles, ${count(['project'])} projects and my studies.`;
    root.hidden = false;
    showPanel(null); draw();
    setTimeout(() => stage.classList.remove('is-new'), 1500);
    window.skillGraph = { skills, select };
    if (window.ResizeObserver) new ResizeObserver(draw).observe(stage); else window.addEventListener('resize', draw);
})();
