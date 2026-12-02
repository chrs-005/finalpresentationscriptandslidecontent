// Overlay UI: slide text, navigation, edit mode (saved per viewer), photo mode, model toggle.
export function initUI({ slides, onGo }) {
  const layer = document.getElementById('slides');
  const photo = document.getElementById('photo');
  const prog = document.getElementById('prog');
  const count = document.getElementById('count');
  const toast = document.getElementById('toast');
  const store = (() => { try { const k = '__probe'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch { return null; } })();
  const KEY = 'ppv-deck-edits-v1';
  let edits = {}; try { edits = JSON.parse(store?.getItem(KEY) || '{}'); } catch { }

  slides.forEach((s, i) => {
    const el = document.createElement('section');
    el.className = `slide ${s.layout}`; el.dataset.i = i;
    el.innerHTML = `<div class="panel">${s.html}</div>
`;
    el.classList.add('s-' + s.id);
    let k = 0;
    el.querySelectorAll('[data-e]').forEach(e => {
      const id = `${s.id}:${k++}`; e.dataset.k = id;
      if (edits[id] != null) e.innerHTML = edits[id];
      e.addEventListener('input', () => { edits[id] = e.innerHTML; try { store?.setItem(KEY, JSON.stringify(edits)); } catch { } });
    });
    // stagger children
    el.querySelectorAll('.panel > *').forEach((c, j) => c.style.setProperty('--d', `${0.35 + j * 0.09}s`));
    layer.appendChild(el);
  });
  const imgs = {};
  const brand = document.createElement('div'); brand.id = 'brand'; brand.textContent = 'EECE 501 · Final Year Project · Fall 2026';
  const num = document.createElement('div'); num.id = 'num';
  document.body.append(brand, num);
  const placeBrand = (animate) => {
    brand.classList.toggle('anim', !!animate);
    const ph = slides[i].id === 'cover' && layer.querySelector('.s-cover .brand-ph');
    const pad = Math.max(28, Math.min(88, innerWidth * 0.05)), top = Math.max(22, Math.min(40, innerHeight * 0.04));
    if (ph) { const r = ph.getBoundingClientRect(); brand.style.left = r.left + 'px'; brand.style.top = r.top + 'px'; brand.classList.add('big'); }
    else { brand.classList.remove('big'); brand.style.left = (innerWidth - pad - brand.offsetWidth) + 'px'; brand.style.top = top + 'px'; }
  };
  addEventListener('resize', () => placeBrand(false));

  let i = 0, editing = false, photoMode = false, hidden = false;
  const show = () => {
    layer.querySelectorAll('.slide').forEach(e => e.classList.toggle('on', +e.dataset.i === i));
    prog.style.width = `${((i + 1) / slides.length) * 100}%`;
    count.textContent = `${i + 1} / ${slides.length}`;
    Object.entries(imgs).forEach(([k, im]) => im.classList.toggle('on', photoMode && slides[i].photo === k));
    history.replaceState(null, '', '#' + slides[i].id);
    num.textContent = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    requestAnimationFrame(() => placeBrand(show.ran)); show.ran = true;
  };
  const go = n => { n = Math.max(0, Math.min(slides.length - 1, n)); if (n === i) return; i = n; show(); onGo(i); };
  const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 1800); };

  addEventListener('keydown', e => {
    if (editing && e.target.isContentEditable) { if (e.key === 'Escape') { e.target.blur(); } return; }
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(i + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(i - 1); }
    else if (k === 'Home') go(0); else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
    else if (k === 'h' || k === 'H') { hidden = !hidden; document.body.classList.toggle('clean', hidden); say(hidden ? 'Text hidden' : 'Text shown'); }
    else if (k === 'e' || k === 'E') {
      editing = !editing; document.body.classList.toggle('editing', editing);
      layer.querySelectorAll('[data-e]').forEach(x => x.contentEditable = editing ? 'true' : 'false');
      say(editing ? 'Edit mode — click text to change it, E to finish' : 'Edits saved in this browser');
    }
    else if (k === '?') document.body.classList.toggle('help');
  });
  addEventListener('click', e => {
    if (editing || e.target.closest('[data-e],.hud,button')) return;
    go(e.clientX > innerWidth * 0.25 ? i + 1 : i - 1);
  });
  let tx = null;
  addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) go(d < 0 ? i + 1 : i - 1); tx = null; });

  const start = Math.max(0, slides.findIndex(s => s.id === location.hash.slice(1)));
  i = start;
  return {
    ready() { show(); document.getElementById('load').classList.add('gone'); setTimeout(() => say('→ next · E edit text · H hide text · F fullscreen'), 1200); },
    get index() { return i; },
  };
}
