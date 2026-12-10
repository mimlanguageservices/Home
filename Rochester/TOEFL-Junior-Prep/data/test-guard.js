// Timed-test safety, shared by the test pages and the hub.
//   tjDraft: keeps a student's answers on this iPad while they take a timed test, so a reload does not lose work.
//   Lock:    a submitted test stays locked (score + review only) until the teacher enters the PIN.
(function () {
  const TEACHER_PIN = '1959';   // change this to your own PIN
  const DKEY = 'tj_draft', PKEY = 'tj_progress', UKEY = 'tj_unlocked';

  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function setUnlocked(key, on) { const u = read(UKEY); if (on) u[key] = true; else delete u[key]; write(UKEY, u); }

  const tjDraft = {
    load: key => read(DKEY)[key] || null,
    // Submitting a retake locks the test again
    save: (key, v) => { const d = read(DKEY); d[key] = v; write(DKEY, d); if (v.submitted || v.finished) setUnlocked(key, false); },
    clear: key => { const d = read(DKEY); delete d[key]; write(DKEY, d); }
  };
  function tjScore(key) { return read(PKEY)[key] || null; }
  // Timed tests keep the most recent score in c/t and the last three attempts, newest first, in h
  // `extra` is stored with the attempt, e.g. a full test's { pts, max: 900, sec: [...] }
  function tjRecordScore(key, c, t, extra) {
    const p = read(PKEY), old = p[key];
    const prev = old ? (old.h || [{ c: old.c, t: old.t, at: null }]) : [];   // scores saved before the history have no time
    const L = read('tj_leaves')[key];     // leaves during this attempt (see tjWatch)
    const attempt = Object.assign({ c, t }, extra, L && L.n ? { lv: L.n, la: Math.round(L.ms / 1000), lc: L.closed || 0 } : {});
    p[key] = Object.assign({}, attempt, { h: [Object.assign({ at: Date.now() }, attempt)].concat(prev).slice(0, 3) });
    write(PKEY, p);
  }
  // Points for a saved score: its own pts/max (full tests) or out of 300 (one section)
  function tjScorePts(s) { return s.max ? s.pts + '/' + s.max : tjPoints(s.c, s.t) + '/300'; }
  function tjHistoryHtml(key) {
    const s = tjScore(key);
    if (!s || !s.h) return '';
    const when = at => at ? new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'earlier';
    return '<div class="tj-hist">' + s.h.map((a, i) => `<span${i ? '' : ' class="tj-hist-latest"'}>${a.c}/${a.t} &middot; ${a.max ? a.pts + '/' + a.max : tjPoints(a.c, a.t)} pts &middot; ${when(a.at)}${a.lv ? ` &middot; <span class="tj-hist-left" title="Left the test ${a.lv}x">&#9888;&#65039; left ${a.lv}x</span>` : ''}</span>`).join('') + '</div>';
  }
  // Unlocking removes the saved answers (and the leave count) so the retake starts fresh; the score stays on the menu
  function tjUnlock(key) { tjDraft.clear(key); setLeaves(key, null); setUnlocked(key, true); }

  // ---------- Leave tracking (trial, added 2026-12-08) ----------
  // While a timed test is running, every time the student leaves the page (another app, another Safari tab,
  // closing the tab, the Back link) is counted, and the time away still comes off the clock.
  // The first leave shows a warning; after that the test locks until the teacher enters the PIN.
  // The count is saved with the score (lv = times, la = seconds away) and shown on results, the lock screen and the menu.
  const LKEY = 'tj_leaves', FREE_LEAVES = 1, MIN_AWAY_MS = 3000;
  const getLeaves = key => read(LKEY)[key] || { n: 0, ms: 0, closed: 0 };
  function setLeaves(key, v) { const all = read(LKEY); if (v) all[key] = v; else delete all[key]; write(LKEY, all); }
  let ignoreUntil = 0;
  // Use instead of confirm() during a test: the browser's own dialog must not count as leaving
  function tjConfirm(msg) { ignoreUntil = Infinity; try { return confirm(msg); } finally { ignoreUntil = Date.now() + 800; } }
  const dur = s => s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + (s % 60) + ' s';

  // opts: active() = test is running; optional getTime()/setTime(v) = seconds left on the clock
  function tjWatch(key, opts) {
    if (!key) return;
    const active = () => !!opts.active();
    function goneAway() {
      if (!active() || Date.now() < ignoreUntil) return;
      const L = getLeaves(key); if (L.out) return;
      L.out = Date.now(); if (opts.getTime) L.left = opts.getTime();
      setLeaves(key, L);
    }
    function cameBack(reopened) {
      const L = getLeaves(key); if (!L.out) return;
      const ms = Date.now() - L.out, left = L.left;
      delete L.out; delete L.left;
      if (ms < MIN_AWAY_MS || !active()) { setLeaves(key, L); return; }
      L.n++; L.ms += ms; if (reopened) L.closed++;
      if (L.n > FREE_LEAVES) L.locked = true;
      setLeaves(key, L);
      if (opts.getTime && left != null) { const due = left - Math.round(ms / 1000); if (opts.getTime() > due) opts.setTime(due); }
      notice(L, Math.round(ms / 1000));
    }
    function notice(L, awaySec) {
      const old = document.querySelector('.tj-out'); if (old) old.remove();
      const wrap = document.createElement('div');
      wrap.className = 'tj-pin tj-out';
      if (L.locked) {
        wrap.innerHTML = `<div class="tj-pin-box"><div class="tj-out-icon">&#128274;</div><b>Test locked</b>
          <p>You left the test ${L.n} times. Your teacher can see this. Ask your teacher to enter the PIN so you can continue. The clock is still running.</p>
          <input type="password" inputmode="numeric" autocomplete="off" maxlength="8"><div class="tj-pin-err"></div>
          <div class="tj-pin-btns"><button type="button" class="tj-pin-ok">Unlock</button></div></div>`;
        const inp = wrap.querySelector('input'), err = wrap.querySelector('.tj-pin-err');
        const ok = () => {
          if (inp.value === TEACHER_PIN) { const now = getLeaves(key); now.locked = false; setLeaves(key, now); wrap.remove(); }
          else { err.textContent = 'Wrong PIN.'; inp.value = ''; }
        };
        wrap.querySelector('.tj-pin-ok').onclick = ok;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
      } else {
        wrap.innerHTML = `<div class="tj-pin-box"><div class="tj-out-icon">&#9888;&#65039;</div><b>You left the test</b>
          <p>This has been recorded and your teacher can see it.${awaySec ? ' The ' + dur(awaySec) + ' you were away still counts on the clock.' : ''}</p>
          <p><b class="tj-out-warn">If you leave again, the test will lock and only your teacher can unlock it.</b></p>
          <div class="tj-pin-btns"><button type="button" class="tj-pin-ok">Back to the test</button></div></div>`;
        wrap.querySelector('.tj-pin-ok').onclick = () => wrap.remove();
      }
      document.body.appendChild(wrap);
    }
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? goneAway() : cameBack(false));
    window.addEventListener('pagehide', goneAway);
    window.addEventListener('blur', goneAway);          // e.g. Split View or Slide Over with another app
    window.addEventListener('focus', () => cameBack(false));
    window.addEventListener('pageshow', () => cameBack(false));
    // Links (such as Back) during a test: warn first, and count it if the student still leaves
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || !active()) return;
      if (!tjConfirm('You are in the middle of a test. Leaving is recorded and the clock keeps running. Leave anyway?')) { e.preventDefault(); return; }
      ignoreUntil = 0; goneAway();
    }, true);
    // On load: the tab was closed or the page left during the test, or the test is still locked
    const L = getLeaves(key);
    if (L.out) cameBack(true);
    else if (L.locked && active()) notice(L, 0);
  }
  // "Left the test 3 times · 2 min 13 s away" for a saved attempt, or '' when the student never left
  function tjLeavesText(a) { return a && a.lv ? `Left the test ${a.lv} time${a.lv > 1 ? 's' : ''} &middot; ${dur(a.la || 0)} away${a.lc ? ' &middot; closed the tab ' + a.lc + 'x' : ''}` : ''; }
  function tjLeavesHtml(key) { const t = tjLeavesText(tjScore(key)); return t ? `<div class="tj-leaves">&#9888;&#65039; ${t}</div>` : ''; }

  // ---------- Answer shuffle ----------
  // A random option order per question for each attempt, kept in `store` (saved with the draft) so a reload keeps it.
  // Options such as "none of the above" stay last. Returns the original option indexes in display order.
  function tjOrder(store, id, opts) {
    const n = opts.length;
    if (!store) return opts.map((o, j) => j);
    if (!store[id] || store[id].length !== n) {
      const fixed = opts.map((o, j) => j).filter(j => /^(none|all) of the above/i.test(String(opts[j]).trim()));
      const free = opts.map((o, j) => j).filter(j => !fixed.includes(j));
      for (let i = free.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [free[i], free[r]] = [free[r], free[i]]; }
      store[id] = free.concat(fixed);
    }
    return store[id];
  }
  // A test with a score and no saved answers was submitted earlier and has not been unlocked
  function tjLocked(key) { return !!key && !tjDraft.load(key) && !!tjScore(key) && !read(UKEY)[key]; }

  function tjAskPin(onOk) {
    const wrap = document.createElement('div');
    wrap.className = 'tj-pin';
    wrap.innerHTML = `<div class="tj-pin-box"><b>Teacher PIN</b><p>Only your teacher can unlock this test.</p>
      <input type="password" inputmode="numeric" autocomplete="off" maxlength="8"><div class="tj-pin-err"></div>
      <div class="tj-pin-btns"><button type="button" class="tj-pin-cancel">Cancel</button><button type="button" class="tj-pin-ok">Unlock</button></div></div>`;
    document.body.appendChild(wrap);
    const inp = wrap.querySelector('input'), err = wrap.querySelector('.tj-pin-err');
    const ok = () => {
      if (inp.value === TEACHER_PIN) { wrap.remove(); onOk(); }
      else { err.textContent = 'Wrong PIN.'; inp.value = ''; inp.focus(); }
    };
    wrap.querySelector('.tj-pin-cancel').onclick = () => wrap.remove();
    wrap.querySelector('.tj-pin-ok').onclick = ok;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    setTimeout(() => inp.focus(), 50);
  }
  // Ask for the PIN, then unlock the test and reload it from the start
  function tjRetake(key, href) { tjAskPin(() => { tjUnlock(key); location.href = href; }); }

  // Shown when a test was submitted earlier (on this iPad) and has not been unlocked
  function tjLockedHtml(key) {
    const s = tjScore(key);
    return `<div class="tj-locked"><div class="tj-locked-icon">&#128274;</div><h2>Test completed</h2>${s ? `<p>Your score: <b>${s.c} / ${s.t}</b> &middot; <b>${tjScorePts(s).replace('/', ' / ')} points</b></p>` : ''}${tjLeavesHtml(key)}
      <p>This test is locked. To take it again, ask your teacher to unlock it.</p><button type="button" class="tj-unlock-btn" id="tjUnlock">Teacher unlock</button></div>`;
  }

  const css = document.createElement('style');
  css.textContent = `.tj-pin { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(26,32,44,0.55); }
    .tj-pin-box { width: 100%; max-width: 340px; padding: 22px; border-radius: 18px; background: #fff; color: #2d3748; box-shadow: 0 20px 60px rgba(0,0,0,0.3); font-family: inherit; }
    .tj-pin-box b { font-size: 1.2rem; }
    .tj-pin-box p { margin: 6px 0 12px; color: #718096; font-size: 0.95rem; }
    .tj-pin-box input { width: 100%; min-height: 52px; padding: 0 14px; border: 2px solid #c7d2fe; border-radius: 12px; font: 600 1.4rem inherit; font-family: inherit; letter-spacing: 6px; text-align: center; }
    .tj-pin-err { min-height: 22px; margin-top: 6px; color: #e53e3e; font-weight: 600; font-size: 0.9rem; }
    .tj-pin-btns { display: flex; gap: 10px; margin-top: 6px; }
    .tj-pin-btns button, .tj-unlock-btn { flex: 1; min-height: 50px; padding: 0 20px; border: 0; border-radius: 12px; font: 600 1rem inherit; font-family: inherit; touch-action: manipulation; cursor: pointer; }
    .tj-pin-cancel { background: #eef2ff; color: #4c51bf; }
    .tj-pin-ok, .tj-unlock-btn { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
    .tj-locked { text-align: center; padding: 24px 8px; line-height: 1.6; }
    .tj-locked-icon { font-size: 3rem; }
    .tj-locked h2 { margin: 6px 0 10px; }
    .tj-locked p { margin-bottom: 10px; color: #4a5568; }
    .tj-unlock-btn { margin-top: 8px; }
    .tj-hist { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .tj-hist span { padding: 2px 10px; border-radius: 12px; background: #f1f5f9; color: #4a5568; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
    .tj-hist span.tj-hist-latest { background: #eef2ff; color: #4c51bf; }
    .tj-hist span .tj-hist-left, .tj-hist span.tj-hist-latest .tj-hist-left { padding: 0; background: none; color: #c53030; }
    .tj-out { z-index: 200; background: rgba(26,32,44,0.97); }
    .tj-out .tj-pin-box { text-align: center; }
    .tj-out-icon { font-size: 2.6rem; margin-bottom: 4px; }
    .tj-out-warn { font-size: 0.95rem !important; color: #c53030; }
    .tj-leaves { display: inline-block; margin: 10px auto 4px; padding: 8px 14px; border-radius: 12px; background: #fff5f5; color: #c53030; font-weight: 700; font-size: 0.95rem; }`;
  document.head.appendChild(css);

  // Study priorities: each finished timed test stores its mistakes per Learn Skills lesson as
  // tj_skills[score key] = { at, s: { "Verb tenses": [wrong, total], ... } } (the latest attempt replaces the last one).
  // Priority = most mistakes across all tests, then highest error rate. A skill drops out once its lesson
  // is completed after the last test where it was wrong (lessons save `at` in tj_progress["learn:<slug>"]).
  const SKEY = 'tj_skills';
  function tjRecordSkills(key, counts) { if (!key || !Object.keys(counts).length) return; const s = read(SKEY); s[key] = { at: Date.now(), s: counts }; write(SKEY, s); }
  function tjHasSkills(key) { const s = read(SKEY); return key ? !!s[key] : Object.keys(s).length > 0; }
  function tjSkillPriorities() {
    const by = {}, p = read(PKEY), slug = t => t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    Object.values(read(SKEY)).forEach(r => Object.keys(r.s).forEach(k => {
      const [w, t] = r.s[k], x = by[k] || (by[k] = { skill: k, wrong: 0, total: 0, last: 0 });
      x.wrong += w; x.total += t; if (w) x.last = Math.max(x.last, r.at);
    }));
    return Object.values(by).filter(x => x.wrong && !(((p['learn:' + slug(x.skill)] || {}).at || 0) > x.last))
      .sort((a, b) => b.wrong - a.wrong || b.wrong / b.total - a.wrong / a.total);
  }

  Object.assign(window, { tjRecordSkills, tjHasSkills, tjSkillPriorities });
  Object.assign(window, { tjDraft, tjScore, tjScorePts, tjRecordScore, tjHistoryHtml, tjUnlock, tjLocked, tjAskPin, tjRetake, tjLockedHtml, tjWatch, tjConfirm, tjLeavesHtml, tjLeavesText, tjOrder });
})();
