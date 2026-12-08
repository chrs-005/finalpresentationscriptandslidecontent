// Overlay UI: slide text, navigation, edit mode (saved per viewer), photo mode, model toggle.
export function initUI({ slides, onGo }) {
  const layer = document.getElementById('slides');
  const photo = document.getElementById('photo');
  const prog = document.getElementById('prog');
  const count = document.getElementById('count');
  const toast = document.getElementById('toast');
  const store = (() => { try { const k = '__probe'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch { return null; } })();
  const KEY = 'ppv-deck-edits-v1';
  const KEY2 = 'ppv-deck-edits-v2';
  let edits = {}; try { edits = Object.assign({}, window.DECK_EDITS || {}, JSON.parse(store?.getItem(KEY2) || '{}')); } catch { }
  try { const old = JSON.parse(store?.getItem(KEY) || '{}'); for (const [k, v] of Object.entries(old)) if (typeof v === 'string' && !edits[k]) edits[k] = { html: v }; } catch { }
  const ed = k => (edits[k] = edits[k] || {});
  const save = () => { try { store?.setItem(KEY2, JSON.stringify(edits)); } catch { } };
  const base = new WeakMap();
  function applyEdit(e) {
    const v = edits[e.dataset.k]; if (!v) { e.style.translate = ''; e.style.fontSize = ''; e.style.maxWidth = ''; e.style.width = ''; return; }
    if (v.html != null && e.hasAttribute('data-e')) e.innerHTML = v.html;
    e.style.translate = (v.dx || v.dy) ? `${v.dx || 0}px ${v.dy || 0}px` : '';
    if (v.fs) { if (!base.has(e)) { e.style.fontSize = ''; base.set(e, parseFloat(getComputedStyle(e).fontSize) || 16); } e.style.fontSize = (base.get(e) * v.fs).toFixed(1) + 'px'; } else e.style.fontSize = '';
    if (v.w) { e.style.maxWidth = 'none'; e.style.width = v.w + 'px'; } else { e.style.maxWidth = ''; e.style.width = ''; }
  }

  slides.forEach((s, i) => {
    const el = document.createElement('section');
    el.className = `slide ${s.layout}`; el.dataset.i = i;
    el.innerHTML = `<div class="panel">${s.html}</div>
`;
    el.classList.add('s-' + s.id);
    let k = 0;
    el.querySelectorAll('[data-e]').forEach(e => {
      const id = `${s.id}:${k++}`; e.dataset.k = id;
      e.addEventListener('input', () => { ed(id).html = e.innerHTML; save(); });
    });
    const pn = el.querySelector('.panel'); pn.dataset.k = `${s.id}:panel`;
    el.querySelectorAll('.panel *').forEach((c, j) => { if (!c.dataset.k && /^(DIV|UL|OL|LI|TABLE|H1|H2|H3|P|SECTION)$/.test(c.tagName)) c.dataset.k = `${s.id}:b${j}`; });

    // stagger children
    el.querySelectorAll('.panel > *').forEach((c, j) => c.style.setProperty('--d', `${0.35 + j * 0.09}s`));
    layer.appendChild(el);
    el.querySelectorAll('[data-k]').forEach(applyEdit);
  });
  const imgs = {};
  const brand = document.createElement('div'); brand.id = 'brand'; brand.textContent = 'EECE 501 · Final Year Project · Fall 2026';
  const num = document.createElement('div'); num.id = 'num';
  const sec = document.createElement('div'); sec.id = 'sec';
  const strip = () => '<span class="dg"><span class="st">' + [0, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(d => `<i>${d}</i>`).join('') + '</span></span>';
  num.innerHTML = `<span class="by"></span><span class="sep"></span><span class="odo">${strip()}${strip()}</span><span class="tot"> / ${String(slides.length).padStart(2, '0')}</span>`;
  const sts = [...num.querySelectorAll('.st')], dPrev = [null, null];
  let rowPx = 0; const fitRows = () => { const fs = parseFloat(getComputedStyle(num.querySelector('.odo')).fontSize) || 14; rowPx = Math.round(fs * 1.25);
    num.querySelectorAll('.dg, .st i, .tot').forEach(e => { e.style.height = rowPx + 'px'; e.style.lineHeight = rowPx + 'px'; });
    sts.forEach((el, k) => { const d = dPrev[k]; if (d !== null) { el.style.transition = 'none'; el.style.transform = `translateY(${-(d === 0 ? 10 : 10 - d) * rowPx}px)`; } }); };
  addEventListener('resize', () => requestAnimationFrame(fitRows));
  const setDigit = (k, d) => { if (!rowPx) fitRows(); const el = sts[k], p = dPrev[k]; dPrev[k] = d; const pos = x => `translateY(${-x * rowPx}px)`;
    if (p === null || p === d) { el.style.transition = 'none'; el.style.transform = pos(d === 0 ? 10 : 10 - d); return; }
    const fwd = (d - p + 10) % 10 <= 5;
    if (fwd && d === 0) { el.style.transition = ''; el.style.transform = pos(0); setTimeout(() => { el.style.transition = 'none'; el.style.transform = pos(10); }, 620); return; }
    if (!fwd && p === 0) { el.style.transition = 'none'; el.style.transform = pos(0); void el.offsetWidth; el.style.transition = ''; el.style.transform = pos(10 - d); return; }
    el.style.transition = ''; el.style.transform = pos(d === 0 ? 10 : 10 - d); };
  document.body.append(brand, num, sec);
  const placeBrand = (animate) => {
    brand.classList.toggle('anim', !!animate);
    const ph = slides[i].id === 'cover' && layer.querySelector('.s-cover .brand-ph');
    const F = window.__frame ? window.__frame() : { fl: 0, ft: 0, p: innerWidth / 1920 }, pad = F.fl + 88 * F.p, top = F.ft + 40 * F.p;
    if (ph) { const r = ph.getBoundingClientRect(); brand.style.left = r.left + 'px'; brand.style.top = r.top + 'px'; brand.classList.add('big'); }
    else { brand.classList.remove('big'); brand.style.left = pad + 'px'; brand.style.top = (F.ft + F.fh - 26 * F.p - brand.offsetHeight) + 'px'; }
  };
  addEventListener('resize', () => placeBrand(false));

  let i = 0, editing = false, photoMode = false, hidden = false;
  let secKey = null;
  const secHTML = t => { const m = t.match(/^(\d+)\s*·\s*(.*)$/); return m ? `<b>${+m[1]}</b><span>${m[2].replace(/&(?!amp;)/g, '&amp;')}</span>` : ''; };
  const setSec = (t, prevI) => {
    if (t === secKey) return; const old = secKey; secKey = t;
    const fromOutline = prevI !== undefined && slides[prevI] && slides[prevI].id === 'outline' && t;
    document.querySelectorAll('.secfly').forEach(f => f.remove()); layer.querySelectorAll('.s-outline .outl li').forEach(l => l.style.visibility = '');
    const all = [...sec.querySelectorAll('.si')], cur = all.filter(e => !e.classList.contains('out')).pop() || null;
    all.forEach(e => { if (e !== cur) { e.classList.add('out'); clearTimeout(e._rm); e._rm = setTimeout(() => e.remove(), 700); } });
    const nx = document.createElement('div'); nx.className = 'si'; nx.innerHTML = secHTML(t);
    if (!t) { if (cur) { cur.classList.add('out'); cur._rm = setTimeout(() => cur.remove(), 600); } sec.classList.remove('on'); return; }
    sec.classList.add('on');
    if (fromOutline) {
      const n = +t.match(/^(\d+)/)[1], li = layer.querySelector(`.s-outline .outl li:nth-child(${n})`);
      if (cur) cur.remove(); nx.style.transition = 'none'; nx.style.opacity = 0; sec.appendChild(nx); sec.style.transition = 'none'; sec.classList.add('on'); void sec.offsetWidth; sec.style.transition = '';
      if (li) { const r0 = li.getBoundingClientRect(), r1 = nx.getBoundingClientRect();
        const fl = document.createElement('div'); fl.className = 'secfly outl'; fl.innerHTML = `<li>${li.innerHTML.replace(/ data-e(="")?/g, '')}</li>`; document.body.appendChild(fl);
        const L = fl.firstChild; li.style.visibility = 'hidden'; Object.assign(fl.style, { left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px' });
        const a0 = li.querySelector('span').getBoundingClientRect(), a1 = nx.querySelector('span').getBoundingClientRect();
        const s = a1.height / a0.height, tx = a1.left - r0.left - s * (a0.left - r0.left), ty = a1.top - r0.top - s * (a0.top - r0.top);
        requestAnimationFrame(() => requestAnimationFrame(() => { fl.classList.add('go'); fl.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; }));
        let done = false; const fin = () => { if (done) return; done = true; nx.style.transition = 'none'; nx.style.opacity = 1; void nx.offsetWidth; fl.remove(); li.style.visibility = ''; requestAnimationFrame(() => { nx.style.cssText = ''; }); };
        fl.addEventListener('transitionend', e => { if (e.propertyName === 'transform') fin(); }); setTimeout(fin, 2500);
      } else nx.style.cssText = '';
      return;
    }
    if (!cur) { sec.appendChild(nx); return; }
    nx.classList.add('pre'); sec.appendChild(nx); void nx.offsetWidth;
    cur.classList.add('out'); nx.classList.remove('pre'); cur._rm = setTimeout(() => cur.remove(), 700);
  };
  const show = () => {
    layer.querySelectorAll('.slide').forEach(e => e.classList.toggle('on', +e.dataset.i === i));
    prog.style.width = `${((i + 1) / slides.length) * 100}%`;
    count.textContent = `${i + 1} / ${slides.length}`;
    Object.entries(imgs).forEach(([k, im]) => im.classList.toggle('on', photoMode && slides[i].photo === k));
    history.replaceState(null, '', '#' + slides[i].id);
    { const by = num.querySelector('.by'), nb = slides[i].by || ''; num.classList.toggle('noby', !nb);
      if (by.dataset.v === undefined) { by.textContent = nb; by.dataset.v = nb; }
      else if (by.dataset.v !== nb) { by.dataset.v = nb; by.classList.add('out'); clearTimeout(by._t); by._t = setTimeout(() => { by.textContent = by.dataset.v; by.classList.remove('out'); }, 260); } }
    { const n = i + 1; setDigit(0, Math.floor(n / 10) % 10); setDigit(1, n % 10); }
    setSec(slides[i].sec || '', show.prevI);
    show.prevI = i;
    requestAnimationFrame(() => placeBrand(show.ran)); show.ran = true;
  };
  const morph = (a, b) => {
    const A = layer.querySelector(`.slide[data-i="${a}"]`), B = layer.querySelector(`.slide[data-i="${b}"]`);
    document.querySelectorAll('.morph-clone').forEach(c => c.remove());
    B.querySelectorAll('[data-morph]').forEach(t => {
      const s = A.querySelector(`[data-morph="${t.dataset.morph}"]`); if (!s) return;
      const r0 = s.getBoundingClientRect(), r1 = t.getBoundingClientRect(), c0 = getComputedStyle(s), c1 = getComputedStyle(t);
      const c = document.createElement('div'); c.className = 'morph-clone'; c.textContent = t.textContent;
      Object.assign(c.style, { position: 'fixed', zIndex: 30, margin: 0, whiteSpace: 'nowrap', pointerEvents: 'none', fontFamily: c1.fontFamily, fontWeight: c1.fontWeight, letterSpacing: c1.letterSpacing, lineHeight: 1.2, transformOrigin: '0 0' });
      document.body.appendChild(c);
      t.style.visibility = 'hidden'; s.style.visibility = 'hidden';
      const ease = 'cubic-bezier(.83,0,.17,1)', dur = 1250;
      const anim = c.animate([
        { left: r0.left + 'px', top: r0.top + 'px', fontSize: c0.fontSize, color: c0.color, fontWeight: c0.fontWeight },
        { left: r1.left + 'px', top: r1.top + 'px', fontSize: c1.fontSize, color: c1.color, fontWeight: c1.fontWeight }], { duration: dur, easing: ease, fill: 'forwards' });
      anim.onfinish = () => { t.style.visibility = ''; s.style.visibility = ''; c.remove(); };
    });
  };
  let step = 1;
  const emitStep = () => { const el = layer.querySelector(`.slide[data-i="${i}"]`); if (el) el.dataset.step = step; dispatchEvent(new CustomEvent('deckstep', { detail: { id: slides[i].id, step } })); };
  const go = n => { n = Math.max(0, Math.min(slides.length - 1, n)); if (n === i) return; const prev = i; i = n; step = n < prev ? (slides[n].steps || 1) : 1; show(); morph(prev, i); onGo(i); emitStep(); };
  const adv = d => { const st = slides[i].steps; if (st) { const ns = step + d; if (ns >= 1 && ns <= st) { step = ns; emitStep(); return; } } go(i + d); };
  const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 1800); };

  addEventListener('keydown', e => {
    if (editing && e.target.isContentEditable) { if (e.key === 'Escape') { e.target.blur(); } return; }
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); adv(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); adv(-1); }
    else if (k === 'Home') go(0); else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
    else if (k === 'h' || k === 'H') { hidden = !hidden; document.body.classList.toggle('clean', hidden); say(hidden ? 'Text hidden' : 'Text shown'); }
    else if (k === 'e' || k === 'E') {
      setEditing(!editing);
    }
    else if (k === '?') document.body.classList.toggle('help');
  });
  // ---------- editor ----------
  const bar = document.createElement('div'); bar.id = 'edbar';
  bar.innerHTML = `<span class="sel">Click a text or box</span>
    <button data-a="fs-">A−</button><button data-a="fs+">A+</button>
    <button data-a="w-">Narrower</button><button data-a="w+">Wider</button>
    <button data-a="up">↑</button><button data-a="down">↓</button><button data-a="left">←</button><button data-a="right">→</button>
    <button data-a="parent">Select parent</button><button data-a="reset">Reset</button>
    <i></i><button data-a="export">Export edits</button><button data-a="import">Import</button><button data-a="clear">Clear all</button><button data-a="done">Done</button>
    <input type="file" accept=".json" hidden>`;
  document.body.appendChild(bar);
  let sel = null;
  const label = bar.querySelector('.sel');
  const select = e => { sel?.classList.remove('ed-sel'); sel = e; if (e) { e.classList.add('ed-sel'); label.textContent = (e.textContent || e.className || e.tagName).trim().slice(0, 28) || e.tagName; } };
  function setEditing(on) {
    editing = on; document.body.classList.toggle('editing', on);
    layer.querySelectorAll('[data-e]').forEach(x => x.contentEditable = on ? 'true' : 'false');
    if (!on) select(null);
    say(on ? 'Edit mode: click to select · type to edit · Alt+drag to move' : 'Edits saved in this browser');
  }
  const bump = (fn) => { if (!sel) return say('Select something first'); const v = ed(sel.dataset.k); fn(v); applyEdit(sel); save(); requestAnimationFrame(() => placeBrand(false)); };
  bar.addEventListener('mousedown', e => e.preventDefault());
  bar.addEventListener('click', e => {
    e.stopPropagation(); const a = e.target.dataset.a; if (!a) return;
    const step = e.shiftKey ? 1 : 8;
    if (a === 'fs-') bump(v => v.fs = Math.max(0.3, +((v.fs || 1) - 0.06).toFixed(2)));
    if (a === 'fs+') bump(v => v.fs = +((v.fs || 1) + 0.06).toFixed(2));
    if (a === 'w-' || a === 'w+') bump(v => v.w = Math.max(80, Math.round((v.w || sel.getBoundingClientRect().width) + (a === 'w+' ? 40 : -40))));
    if (a === 'up') bump(v => v.dy = (v.dy || 0) - step); if (a === 'down') bump(v => v.dy = (v.dy || 0) + step);
    if (a === 'left') bump(v => v.dx = (v.dx || 0) - step); if (a === 'right') bump(v => v.dx = (v.dx || 0) + step);
    if (a === 'parent' && sel) { const p = sel.parentElement.closest('[data-k]'); if (p) select(p); }
    if (a === 'reset' && sel) { const h = edits[sel.dataset.k]?.html; edits[sel.dataset.k] = h != null ? { html: h } : undefined; if (!edits[sel.dataset.k]) delete edits[sel.dataset.k]; applyEdit(sel); save(); }
    if (a === 'clear' && confirmClear()) { edits = {}; save(); location.reload(); }
    if (a === 'export') { const txt = JSON.stringify(edits, null, 1); navigator.clipboard?.writeText(txt).catch(() => { }); const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); const l = document.createElement('a'); l.href = u; l.download = 'edits.json'; l.click();
      let box = document.getElementById('edjson'); if (!box) { box = document.createElement('textarea'); box.id = 'edjson'; box.addEventListener('blur', () => box.remove()); document.body.appendChild(box); }
      box.value = txt; box.focus(); box.select(); say('Edits copied. If no file downloaded, copy the text shown and save it as edits.json'); }
    if (a === 'import') bar.querySelector('input').click();
    if (a === 'done') setEditing(false);
  });
  let clearArmed = 0; function confirmClear() { if (Date.now() - clearArmed < 3000) return true; clearArmed = Date.now(); say('Click "Clear all" again to remove all edits'); return false; }
  bar.querySelector('input').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { edits = JSON.parse(await f.text()); save(); location.reload(); } catch { say('Not a valid edits file'); } });
  let drag = null;
  addEventListener('mousedown', e => {
    if (!editing || e.target.closest('#edbar')) return;
    const t = e.target.closest('[data-k]'); if (!t) return;
    if (t !== sel) select(t);
    if (e.altKey) { e.preventDefault(); const v = ed(t.dataset.k); drag = { t, x: e.clientX, y: e.clientY, dx: v.dx || 0, dy: v.dy || 0 }; }
  }, true);
  addEventListener('mousemove', e => { if (!drag) return; const v = ed(drag.t.dataset.k); v.dx = Math.round(drag.dx + e.clientX - drag.x); v.dy = Math.round(drag.dy + e.clientY - drag.y); applyEdit(drag.t); });
  addEventListener('mouseup', () => { if (drag) { save(); drag = null; placeBrand(false); } });

  addEventListener('click', e => {
    if (editing || e.target.closest('[data-e],.hud,button')) return;
    adv(e.clientX > innerWidth * 0.25 ? 1 : -1);
  });
  let tx = null;
  addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) adv(d < 0 ? 1 : -1); tx = null; });

  const start = Math.max(0, slides.findIndex(s => s.id === location.hash.slice(1)));
  i = start;
  return {
    ready() { show(); setTimeout(emitStep, 50); document.getElementById('load').classList.add('gone'); setTimeout(() => say('→ next · E edit text · H hide text · F fullscreen'), 1200); },
    get index() { return i; },
  };
}
