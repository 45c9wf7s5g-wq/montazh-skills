// Движок «Шалбар». Ролик описывается в video.html, этот файл трогать без нужды не надо.
// render(t) рисует кадр на секунде t. window.DUR — длина, window.SFX — звуки [[сек, файл, громкость]],
// window.AUD — живой звук клипов [[сек, файл, с какой секунды файла, длительность, громкость]].
(() => {
const clamp = x => Math.min(Math.max(x, 0), 1);
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const ease5 = x => 1 - Math.pow(1 - clamp(x), 5);
const inout = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const expo = x => { x = clamp(x); return x === 0 ? 0 : x === 1 ? 1 : x < .5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2; };
const spring = x => { x = clamp(x); return 1 - Math.cos(x * 4.2) * Math.exp(-x * 5.5); };
const num = (v, d = 0) => v === undefined || v === '' ? d : +v;
const XF = 0.32; // половина длины перехода между сценами, сек
const FPS = 30;

const scenes = [...document.querySelectorAll('.scene')];
const SFX = [], AUD = [];
const sfx = (t, name, vol) => SFX.push([+t.toFixed(3), name, vol ?? 0.13]);

scenes.forEach((sc, i) => {
  sc.s = num(sc.dataset.s); sc.e = num(sc.dataset.e, sc.s + 3);
  sc.tin = sc.dataset.tin || 'blur';
  const bg = document.createElement('div');
  bg.className = 'bg ' + (sc.dataset.bg || 'cream');
  sc.prepend(bg);
  const cam = document.createElement('div'); cam.className = 'cam';
  [...sc.childNodes].filter(n => n !== bg && !(n.classList && n.classList.contains('top'))).forEach(n => cam.appendChild(n));
  sc.insertBefore(cam, sc.querySelector(':scope > .top'));
  if (sc.dataset.zo) cam.style.transformOrigin = sc.dataset.zo;
  sc.cam = cam;
  if (i > 0 && sc.dataset.sfx !== 'none' && sc.tin !== 'cut') sfx(sc.s - 0.15, sc.dataset.sfx || 'whoosh', 0.10);

  // текст по словам: .cap (две строки через |) и .tx (любой стиль: mega, rnd, scr, br)
  sc.querySelectorAll('.cap, .tx').forEach(el => {
    const lines = el.innerHTML.split('|').map(s => s.trim());
    const times = (el.dataset.w || '').trim().split(/\s+/).filter(x => x && x !== '|').map(Number);
    const t0 = num(el.dataset.at, 0.1), step = num(el.dataset.step, 0.16);
    const br = el.classList.contains('br');
    let k = 0;
    el.innerHTML = lines.map((ln, li) => {
      const words = ln.split(/\s+/).filter(Boolean);
      const html = words.map(w => {
        const t = times[k] ?? (t0 + k * step); k++;
        return `<span class="w" data-t="${t}">${w}</span>`;
      }).join(' ');
      return `<div class="l${li + 1}">` + (br ? `<span class="w b" data-t="${times[0] ?? t0}">[</span> ${html} <span class="w b" data-t="${times[0] ?? t0}">]</span>` : html) + '</div>';
    }).join('');
  });
  sc.querySelectorAll('.wave').forEach(w => {
    const n = num(w.dataset.bars, 36);
    w.innerHTML = Array.from({ length: n }, (_, k) => `<i style="height:${Math.round(25 + 75 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * .45)))}%"></i>`).join('');
  });
  sc.querySelectorAll('.ring').forEach(r => { r.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" pathLength="1"/></svg>'; });
  sc.querySelectorAll('.loop').forEach(r => { r.innerHTML = '<svg viewBox="0 0 600 300"><path pathLength="1" d="M20 220 C 120 40, 300 40, 300 150 S 480 260, 580 80"/></svg>'; });
  // график удержания: <div class="graph" data-shape="hook|build|pay|good" data-in="сек"></div>
  const SH = { hook: 'M20 20 C 40 170, 60 215, 130 228 L 580 252', build: 'M20 20 C 70 60, 120 70, 220 85 C 310 100, 330 215, 420 232 L 580 250',
    pay: 'M20 20 C 70 55, 140 70, 300 85 L 470 100 C 525 110, 545 225, 580 258', good: 'M20 20 C 60 45, 120 58, 300 66 L 580 82' };
  sc.querySelectorAll('.graph').forEach(g => {
    const d = SH[g.dataset.shape] || g.dataset.shape;
    g.innerHTML = `<svg viewBox="0 0 600 280"><path class="gl" pathLength="1" d="${d}"/><g class="ax"><line x1="20" y1="270" x2="590" y2="270"/><line x1="20" y1="10" x2="20" y2="270"/><text x="28" y="22">100%</text><text x="28" y="148">50%</text></g></svg>`;
  });
  sc.querySelectorAll('.clouds').forEach(c => {
    // облака-шторка: пухлые облака проезжают через кадр и закрывают склейку
    const n = num(c.dataset.n, 9);
    c.innerHTML = Array.from({ length: n }, (_, k) => {
      const y = -200 + (k * 2111 % 2300), w = 900 + (k * 733 % 600);
      return `<img src="a/cloud.png" style="top:${y}px;width:${w}px" data-k="${k}">`;
    }).join('');
    if (c.dataset.sfx === undefined) sfx(sc.s + num(c.dataset.in) - 0.1, 'whoosh', 0.12);
  });
  sc.querySelectorAll('[data-in][data-sfx]').forEach(el => sfx(sc.s + num(el.dataset.in), el.dataset.sfx, num(el.dataset.vol, 0.13)));
  // живой звук клипа: data-audio="media/clips/c1.m4a" (громкость data-avol)
  sc.querySelectorAll('.clip[data-audio]').forEach(el => {
    const at = num(el.dataset.at), n = num(el.dataset.n, 1);
    const from = sc.s + at, to = Math.min(sc.e + XF, from + n / FPS);
    AUD.push([+from.toFixed(3), el.dataset.audio, 0, +(to - from).toFixed(3), num(el.dataset.avol, 0.5)]);
  });
});

window.DUR = Math.max(...scenes.map(s => s.e));
window.SFX = SFX; window.AUD = AUD;

function camera(sc, lt) {
  // data-z="от,до" — масштаб камеры за сцену (по умолчанию лёгкий наезд 1→1.04)
  // data-zd — за сколько секунд (по умолчанию вся сцена), data-zt — с какой секунды, data-zr="от,до" — поворот
  // data-zx / data-zy="от,до" — сдвиг в px
  const d = sc.dataset, len = sc.e - sc.s;
  const [z0, z1] = (d.z || '1,1.04').split(',').map(Number);
  const zt = num(d.zt, 0), zd = num(d.zd, len - zt);
  const fn = d.ze === 'expo' ? expo : d.ze === 'ease' ? ease5 : d.ze === 'lin' ? clamp : inout;
  const p = fn((lt - zt) / zd);
  const z = z0 * Math.pow(z1 / z0, p); // экспонента — «бесконечный» зум выглядит ровно
  const [r0, r1] = (d.zr || '0,0').split(',').map(Number);
  const [x0, x1] = (d.zx || '0,0').split(',').map(Number);
  const [y0, y1] = (d.zy || '0,0').split(',').map(Number);
  return { z, r: r0 + (r1 - r0) * p, x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p };
}

function render(t) {
  scenes.forEach((sc, i) => {
    const lt = t - sc.s, next = scenes[i + 1];
    const nin = next ? next.tin : 'cut';
    const pre = sc.tin === 'cut' ? 0 : XF, post = nin === 'cut' ? 0 : XF;
    const vis = t >= sc.s - pre && t < sc.e + post;
    sc.style.display = vis ? 'block' : 'none'; if (!vis) return;
    const pin = pre ? ease((t - sc.s + XF) / (2 * XF)) : 1;
    const pout = post ? ease((t - sc.e + XF) / (2 * XF)) : 0;
    const c = camera(sc, lt);
    let tf = '', blur = 0, op = 1;
    // вход
    if (sc.tin === 'blur') { op *= i === 0 ? 1 : pin; blur += (1 - pin) * 26; tf += `scale(${1 + (1 - pin) * 0.07}) `; }
    if (sc.tin === 'whip') { const q = expo((t - sc.s + XF) / (2 * XF)); tf += `translateX(${((1 - q) * 1100).toFixed(1)}px) `; blur += Math.sin(q * Math.PI) * 30; }
    if (sc.tin === 'rise') { const q = expo((t - sc.s + XF) / (2 * XF)); tf += `translateY(${((1 - q) * 1900).toFixed(1)}px) `; blur += Math.sin(q * Math.PI) * 30; }
    if (sc.tin === 'spin') { const q = expo((t - sc.s + XF) / (2 * XF)); tf += `rotate(${((1 - q) * -35).toFixed(2)}deg) scale(${(1.6 - 0.6 * q).toFixed(3)}) `; op *= clamp(q * 3); blur += Math.sin(q * Math.PI) * 24; }
    // выход (зависит от того, как входит следующая сцена)
    if (nin === 'blur') { op *= 1 - pout; blur += pout * 22; tf += `scale(${1 - pout * 0.05}) `; }
    if (nin === 'whip') { const q = expo((t - sc.e + XF) / (2 * XF)); tf += `translateX(${(-q * 1100).toFixed(1)}px) `; blur += Math.sin(q * Math.PI) * 30; }
    if (nin === 'rise') { const q = expo((t - sc.e + XF) / (2 * XF)); tf += `translateY(${(-q * 1900).toFixed(1)}px) `; blur += Math.sin(q * Math.PI) * 30; }
    if (nin === 'spin') { const q = expo((t - sc.e + XF) / (2 * XF)); tf += `rotate(${(q * 25).toFixed(2)}deg) scale(${(1 - 0.3 * q).toFixed(3)}) `; op *= 1 - clamp(q * 1.4 - 0.4); }
    sc.style.opacity = op.toFixed(3);
    sc.style.zIndex = sc.tin === 'blur' || sc.tin === 'cut' ? 1 : 2;
    sc.style.transform = tf;
    sc.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    sc.cam.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(3)}deg) scale(${c.z.toFixed(5)})`;

    // слова
    sc.querySelectorAll('.cap .l2').forEach(l => { const f = l.querySelector('.w'); l.style.opacity = f ? ease((lt - num(f.dataset.t)) / 0.25) : 0; });
    sc.querySelectorAll('.w').forEach(w => {
      const host = w.closest('.tx, .cap'), x = lt - num(w.dataset.t);
      if (host.classList.contains('mega')) {        // узкий капс: вылетает снизу из-под маски
        const p = ease5(x / 0.38);
        w.style.opacity = clamp(x / 0.08);
        w.style.transform = `translateY(${((1 - p) * 70).toFixed(1)}%) scaleY(${(1 + (1 - p) * 0.25).toFixed(3)})`;
        w.style.clipPath = `inset(${((1 - p) * -20).toFixed(1)}% -10% ${((1 - p) * 70).toFixed(1)}% -10%)`;
      } else if (host.classList.contains('scr')) {   // рукопись: дописывается слева направо
        const p = inout(x / num(host.dataset.wd, 0.7));
        w.style.opacity = p > 0 ? 1 : 0;
        w.style.clipPath = `inset(-30% ${((1 - p) * 100).toFixed(1)}% -30% -5%)`;
      } else if (host.classList.contains('rnd')) {   // круглый жирный: пружинка
        const p = spring(x / 0.6);
        w.style.opacity = clamp(x / 0.12);
        w.style.transform = `translateY(${((1 - p) * 40).toFixed(1)}px) scale(${(0.7 + 0.3 * p).toFixed(3)}) rotate(${((1 - p) * -6).toFixed(2)}deg)`;
      } else {                                       // обычные и [скобки]: проявление из размытия
        const p = ease(x / 0.32);
        w.style.opacity = p; w.style.filter = p < 1 ? `blur(${((1 - p) * 10).toFixed(1)}px)` : 'none';
        w.style.transform = `translateY(${((1 - p) * 14).toFixed(1)}px)`;
      }
    });
    // целый текстовый блок может уйти: data-out на .tx обрабатывается ниже вместе с остальными

    sc.querySelectorAll('[data-in],[data-float],[data-drift],[data-out]').forEach(el => {
      if (el.classList.contains('clouds')) return;
      const d = el.dataset; let o = 1, tf = '', f = 0;
      if (d.in !== undefined) {
        const p = (lt - num(d.in)) / num(d.dur, 0.6);
        o = clamp(p * 2.2);
        const sp = d.pop !== undefined ? spring(p) : ease5(p);
        const from = d.from || 'scale';
        const dist = num(d.dist, 260);
        if (from === 'left') tf += `translateX(${(-(1 - sp) * dist).toFixed(1)}px) `;
        if (from === 'right') tf += `translateX(${((1 - sp) * dist).toFixed(1)}px) `;
        if (from === 'bottom') tf += `translateY(${((1 - sp) * dist).toFixed(1)}px) `;
        if (from === 'top') tf += `translateY(${(-(1 - sp) * dist).toFixed(1)}px) `;
        if (from === 'flip') tf += `perspective(1400px) rotateY(${((1 - sp) * 75).toFixed(2)}deg) `;
        if (from === 'none') o = p > 0 ? 1 : 0; else tf += `scale(${(0.82 + 0.18 * sp).toFixed(4)}) `;
        f = from === 'none' ? 0 : (1 - ease(p)) * 14;
      }
      if (d.out !== undefined) { const q = ease((lt - num(d.out)) / 0.4); o *= 1 - q; f += q * 14; tf += `scale(${(1 - q * 0.08).toFixed(4)}) `; }
      if (d.float !== undefined) { const a = num(d.float, 14), ph = el.ph ??= (el.offsetLeft * 0.013 + el.offsetTop * 0.007); tf += `translateY(${(Math.sin(lt * 1.6 + ph) * a).toFixed(1)}px) rotate(${(Math.sin(lt * 1.1 + ph) * a * 0.12).toFixed(2)}deg) `; }
      if (d.drift !== undefined) { const [dx, dy] = d.drift.split(',').map(Number); const k = clamp(lt / (sc.e - sc.s)); tf += `translate(${(dx * k).toFixed(1)}px,${(dy * k).toFixed(1)}px) `; }
      if (d.rot !== undefined) tf += `rotate(${d.rot}deg) `;
      el.style.opacity = o.toFixed(3); el.style.transform = tf;
      el.style.filter = f > 0.3 ? `blur(${f.toFixed(1)}px)` : '';
    });

    // клипы: последовательность кадров media/clips/<имя>/0001.jpg…
    sc.querySelectorAll('.clip').forEach(el => {
      const n = num(el.dataset.n, 1), sp = num(el.dataset.speed, 1);
      let k = Math.floor((lt - num(el.dataset.at)) * FPS * sp);
      k = el.dataset.loop !== undefined ? ((k % n) + n) % n : Math.min(Math.max(k, 0), n - 1);
      const src = `${el.dataset.seq}/${String(k + 1).padStart(4, '0')}.jpg`;
      if (el.getAttribute('src') !== src) el.setAttribute('src', src);
    });
    // облака-шторка
    sc.querySelectorAll('.clouds').forEach(c => {
      const p = (lt - num(c.dataset.in)) / num(c.dataset.dur, 1.3);
      c.style.display = p > -0.05 && p < 1.05 ? 'block' : 'none';
      [...c.children].forEach(img => {
        const k = +img.dataset.k, q = inout(p * 1.15 - (k % 4) * 0.05);
        img.style.left = (1300 - q * 2900 + (k * 377 % 500) - 250) + 'px';
        img.style.transform = `scale(${(1 + 0.15 * Math.sin(k)).toFixed(3)})`;
      });
    });
    // мини-рилс: полоска просмотра бежит (data-play — старт, data-pdur — длительность, data-pto — до скольки, 0..1)
    sc.querySelectorAll('.reel').forEach(r => {
      const p = clamp((lt - num(r.dataset.play, 0)) / num(r.dataset.pdur, 3)) * num(r.dataset.pto, 1);
      r.style.setProperty('--p', p.toFixed(3));
    });
    // линии-направляющие и петли рисуются
    sc.querySelectorAll('.guides').forEach(g => {
      const p = inout((lt - num(g.dataset.in)) / num(g.dataset.gdur, 0.8));
      g.style.setProperty('--p', p.toFixed(3));
    });
    sc.querySelectorAll('.ring, .loop, .graph').forEach(r => {
      const p = inout((lt - num(r.dataset.in)) / num(r.dataset.ldur, 0.8));
      r.querySelector('.gl, circle, path').style.strokeDashoffset = (1 - p).toFixed(3);
      if (r.classList.contains('graph')) return;
      r.style.opacity = r.dataset.out !== undefined ? 1 - ease((lt - num(r.dataset.out)) / 0.3) : 1;
      r.style.filter = '';
      if (r.classList.contains('ring')) r.style.transform = `translate(-50%,-50%) scale(${(0.9 + 0.1 * ease((lt - num(r.dataset.in)) / 0.7)).toFixed(3)})`;
      else r.style.transform = r.dataset.rot ? `rotate(${r.dataset.rot}deg)` : '';
    });
    sc.querySelectorAll('[data-count]').forEach(el => {
      const target = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length;
      const p = inout((lt - num(el.dataset.cin, num(el.dataset.in))) / num(el.dataset.cdur, 1.2));
      el.textContent = (target * p).toFixed(dec);
    });
    sc.querySelectorAll('[data-type]').forEach(el => {
      const s = el.dataset.type, p = clamp((lt - num(el.dataset.tin)) / num(el.dataset.tdur, 1.5));
      el.textContent = s.slice(0, Math.round(s.length * p)) + (p > 0 && p < 1 ? '|' : '');
    });
    sc.querySelectorAll('.wave').forEach(w => {
      const play = lt - num(w.dataset.play, 0);
      [...w.children].forEach((b, k) => { b.style.transform = `scaleY(${play > 0 ? (0.45 + 0.55 * Math.abs(Math.sin(lt * 7 + k * 0.8))).toFixed(3) : 0.45})`; });
    });
    sc.querySelectorAll('.typing').forEach(el => {
      [...el.children].forEach((dot, k) => dot.style.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * 9 - k * 0.9)));
    });
    sc.querySelectorAll('.cursor[data-path]').forEach(el => {
      // курсор едет по точкам: data-path="x,y,сек x,y,сек ..." ; data-click="сек"
      const pts = el.dataset.path.trim().split(/\s+/).map(s => s.split(',').map(Number));
      let [x, y] = pts[0];
      for (let j = 1; j < pts.length; j++) {
        const [px, py, pt] = pts[j - 1], [nx, ny, nt] = pts[j];
        if (lt >= pt) { const q = inout((lt - pt) / (nt - pt)); x = px + (nx - px) * q; y = py + (ny - py) * q; }
      }
      const ck = lt - num(el.dataset.click, -9);
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.scale = ck > 0 && ck < 0.2 ? 0.82 : 1;
    });
  });
}
window.render = render;
// ждём, пока все кадры клипов на экране загрузятся (для рендера)
window.ready = () => Promise.all([...document.images].filter(i => i.offsetParent !== null || i.closest('.scene')?.style.display === 'block').map(i => i.complete ? i.decode().catch(() => {}) : new Promise(r => { i.onload = i.onerror = r; })));
document.fonts.ready.then(() => render(0));
})();
