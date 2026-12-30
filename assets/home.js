(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const de = document.documentElement.lang.startsWith('de');
  const t = (en, german) => de ? german : en;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const bench = t('Bench press', 'Bankdrücken');
  const nextWeek = t('Next week', 'Nächste Woche');
  const rest = t('Rest', 'Satzpause');
  const reps = t('reps', 'Wdh.');
  const log = n => t(`Log set ${n} of 3`, `Satz ${n} von 3`);
  const setCount = n => t(`${n} sets`, `${n} Sätze`);
  const volume = [t('Far too little','Viel zu wenig'), t('Just right','Genau richtig'), t('Too much','Zu viel'), t('A bit too little','Etwas zu wenig')];
  const again = t('Try again', 'Nochmals');
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12 5 5L20 5"/></svg>';
  const longVolume = t('How was the chest volume?', 'Wie war das Volumen für die Brust?');
  const time = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const percent = (s, seconds) => 100 * seconds / ((s.until - s.started) / 1000);
  const clock = seconds => `<span data-clock>${time(seconds)}</span>`;
  const wrist = $('#wrist');
  const phone = $('.phone');
  // At narrow widths only part of the phone is visible. Keep focus on the watch.
  const desktop = matchMedia('(min-width: 1171px)');
  function phoneAccess() { phone.inert = !desktop.matches; }
  desktop.addEventListener('change', phoneAccess);
  phoneAccess();
  const full = $('#full');
  let state = Workout.start();
  let restTick;

  function adjust(key, value, unit) {
    const kg = key === 'kg';
    const less = kg ? t('Decrease weight','Gewicht senken') : t('Fewer reps','Weniger Wiederholungen');
    const more = kg ? t('Increase weight','Gewicht erhöhen') : t('More reps','Mehr Wiederholungen');
    return `<div class="adjust">
      <button data-act="${key}-" aria-label="${less}" ${value <= (kg ? 0 : 1) ? 'disabled' : ''}>−</button>
      <b class="${String(value).length > 4 ? 'long' : ''}">${value} <small>${unit}</small></b>
      <button data-act="${key}+" aria-label="${more}" ${value >= (kg ? 2000 : 999) ? 'disabled' : ''}>+</button>
    </div>`;
  }

  // The same actions work on the watch, in the large controls, and in the tour.
  function controls(s, small, seconds, interactiveCard = false) {
    const eyebrow = title => small ? `<p class="exercise">${title}</p>` : '';
    const button = (action, label) => `<button class="wide" data-act="${action}">${label}</button>`;
    switch (s.phase) {
      case 'set':
        return eyebrow(`${bench} · 2 RIR`) + adjust('kg', s.kg, 'kg') + adjust('reps', s.reps, reps) +
          button('log', `${check} ${log(s.sets.length + 1)}`);
      case 'rest':
        return `${eyebrow(rest)}<div class="clock"><i style="--time:${percent(s,seconds)}%"></i>${clock(seconds)}</div>
          <p class="next-up">${bench}<span>${s.kg} kg × ${s.reps}</span></p>
          <div class="rest-controls"><button data-act="add">+30 s</button><button data-act="skip">${t('Skip','Weiter')}</button></div>`;
      case 'volume':
        return `${eyebrow(t('Chest','Brust'))}
          <p class="question">${small ? t('How was the volume?', 'Wie war das Volumen?') : longVolume}</p>
          ${interactiveCard ? `<p class="preview-label">${nextWeek}</p>` : ''}
          <div class="choices">${[0,3,1,2].map(n => {
            const preview = interactiveCard ? `<small>${setCount(Workout.nextSets(n))}</small>` : '';
            return `<button data-act="volume:${n}">${volume[n]}${preview}</button>`;
          }).join('')}</div>`;
      case 'result':
        return `${eyebrow(nextWeek)}<strong class="result-count">${setCount(Workout.nextSets(s.volume))}</strong>
          <p class="next-up">${small ? bench : t('Next week’s bench press preview','Vorschau fürs nächste Bankdrücken')}</p>
          ${button('reset', again)}`;
    }
  }
  function face(s, seconds, animate) {
    return `<div class="dial${animate ? ' show' : ''}"><div class="time" aria-hidden="true">9:41</div>${controls(s, true, seconds)}</div>`;
  }

  // The small phone mirrors the current set. Actual app captures are in the gallery.
  function mirror(s, seconds) {
    const listed = Array.from({length:3}, (_, i) => {
      const done = i < s.sets.length;
      const current = i === s.sets.length;
      const set = s.sets[i] || (current ? s : {kg:80,reps:10});
      const loggable = current && s.phase === 'set';
      const row = loggable ? 'button' : 'div';
      return `<${row} ${loggable ? `data-act="log" aria-label="${log(i+1)}"` : ''} class="mob-row ${done?'done':current?'active':''}">
        <span>${i+1}</span><span>${set.kg}</span><span>${set.reps}</span><b>${done || current ? check : ''}</b></${row}>`;
    }).join('');
    const bottom = {
      set: `${t('Workout','Training')} <em>Ⅱ &nbsp; ${t('Pause','Anhalten')}</em>`,
      rest: `<span>${rest} ${clock(seconds)}</span> <button data-act="add">+30 s</button><button data-act="skip">${t('Skip','Weiter')}</button>`,
      volume: '',
      result: `${nextWeek} · ${setCount(Workout.nextSets(s.volume))} <button data-act="reset">${again}</button>`
    };
    return `<div class="mirror">
      <div class="status">9:41<span></span><svg viewBox="0 0 42 9" fill="currentColor"><path d="M0 6h2v3H0zm4-2h2v5H4zm4-2h2v7H8zm4-2h2v9h-2zm5 2q5-4 10 0l-5 7z"/><rect x="30" y="1" width="12" height="7" rx="2"/></svg></div>
      <div class="mobile-nav"><b><small>Winter</small>${t('Week 2','Woche 2')}</b><i class="mode-icons"><svg viewBox="0 0 54 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M1 3h.2M1 9h.2M1 15h.2M6 3h12M6 9h12M6 15h12M34 7V2h5M47 2h5v5M52 12v5h-5M39 17h-5v-5"/></svg></i><b>☰</b></div>
      <div class="mob-title">${t('Upper A','Oberkörper A')} <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 12h.2m5.8 0h.2m5.8 0h.2" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div>
      <div class="mob-progress"><i></i><i></i><i></i><i></i></div>
      <div class="mob-detail">${t('Day 1 of 4 this week','Tag 1 von 4 diese Woche')}<span>2 RIR</span></div>
      <div class="mob-card"><strong>${bench}</strong><small>${t('Barbell · Chest','Langhantel · Brust')} · ±2.5 kg</small>
        <div class="mob-row labels"><span>${t('Set','Satz')}</span><span>kg</span><span>${reps}</span></div>
        ${listed}<small>${t('Last time','Letztes Mal')} &nbsp;77.5 kg × 10 · 10 · 10</small>
      </div>
      <div class="mob-teaser"><strong>${t('Seated cable row','Kabelrudern sitzend')}</strong><small>${t('3 sets left','Noch 3 Sätze')}</small></div>
      <div class="mob-action">${bottom[s.phase]}</div>
      <div class="mob-action">${t('Finish workout','Training abschliessen')}<em>›</em></div>
      ${s.phase === 'volume' ? `<div class="mob-feedback">${controls(s,false,seconds)}</div>` : ''}
      <div class="mob-line"></div></div>`;
  }

  function describe(s) {
    const number = Workout.nextSets(s.volume);
    switch (s.phase) {
      case 'set': return s.sets.length === 1
        ? t('Last week you pressed 77.5 kg for 10 reps. Try 80 kg today. Adjust the weight or reps and log set two. Nothing is saved.',
            'Letzte Woche hast du 77.5 kg zehnmal gedrückt. Heute sind 80 kg das Ziel. Passe Gewicht oder Wiederholungen an und erfasse Satz zwei. Die Demo speichert nichts.')
        : t('One last set. Log it to see the question that helps shape next week’s workout.',
            'Ein letzter Satz. Erfasse ihn und beantworte die Frage für dein nächstes Training.');
      case 'rest': return t('Your rest timer started with set two. Need to correct it? Undo the set to stop the timer and edit your numbers.',
            'Mit dem zweiten Satz hat die Pause begonnen. Machst du den Satz rückgängig, endet die Pause und du kannst deine Werte korrigieren.');
      case 'volume': return t('Were three sets enough for your chest? Each answer shows how many sets you’ll get next Monday.',
            'Waren drei Sätze für die Brust genug? Bei jeder Antwort siehst du, wie viele Sätze nächsten Montag anstehen.');
      case 'result': return t(`You logged three sets. With this answer Crescive Fit would plan ${number} for next Monday. Compare other answers below.`,
            `Du hast drei Sätze erfasst. Mit dieser Antwort plant Crescive Fit für nächsten Montag ${number} Sätze. Vergleiche unten andere Antworten.`);
    }
  }

  function updateTime() {
    const now = Date.now();
    if (now >= state.until) return act('tick');
    const left = Math.ceil((state.until - now) / 1000);
    all('main [data-clock]').forEach(el => el.textContent = time(left));
    all('main .clock i').forEach(el => el.style.setProperty('--time', percent(state,left) + '%'));
    restTick = setTimeout(updateTime, state.until - now - (left - 1)*1000 + 5);
  }

  function render(changed) {
    clearTimeout(restTick);
    const left = Math.max(0, Math.ceil((state.until - Date.now()) / 1000));
    wrist.innerHTML = face(state, left, changed);
    phone.innerHTML = mirror(state, left);
    $('#guide').textContent = describe(state);
    $('.set-track').innerHTML = [0,1,2].map(i => {
      const done = state.sets[i];
      return `<span class="${done ? 'done' : i === state.sets.length ? 'active' : ''}">${done ? check : ''}${done ? `${done.kg} × ${done.reps}` : t(`Set ${i+1}`,`Satz ${i+1}`)}</span>`;
    }).join('');
    const count = state.sets.length;
    const undo = count > 1 && state.phase !== 'result'
      ? `<button class="undo" data-act="undo">${t(`Undo set ${count}`, `Satz ${count} rückgängig machen`)}</button>`
      : '';
    full.innerHTML = controls(state, false, left, true) + undo;
    full.classList.toggle('show', changed);
    if (state.phase === 'rest') updateTime();
  }

  function act(action, from) {
    const source = from?.closest('#wrist, #full, .phone');
    const previous = state;
    state = Workout.step(state, action, Date.now());
    if (previous === state) return;
    const changed = previous.phase !== state.phase;
    const region = source || document.activeElement.closest('#wrist, #full, .phone');
    $('.hint').hidden = action !== 'reset';
    render(changed);
    if (region) {
      const target = (action !== 'undo' && $(`[data-act="${action}"]:not(:disabled)`,region)) ||
        $('.wide',region) || $('button:not(:disabled)',region);
      target?.focus({preventScroll:true});
    }
    const correction = action === 'undo' ? t('Set reopened. ', 'Satz wieder offen. ') : '';
    $('#announcement').textContent = correction + (state.phase === 'set'
      ? `${log(state.sets.length + 1)}, ${state.kg} kg, ${state.reps} ${reps}`
      : (action === 'add' ? `${rest} ${time(Math.ceil((state.until - Date.now())/1000))}` : describe(state)));
    if (state.phase === 'result') compare(state.volume);
    if (action === 'reset') compare(3);
  }

  // Compare the volume answer with the same sample exercise, even before logging.
  function compare(value) {
    const count = Workout.nextSets(value);
    all('[data-volume]').forEach(el => el.setAttribute('aria-pressed', Number(el.dataset.volume) === value));
    $('.future b').textContent = setCount(count);
    const blocks = $('.future .blocks');
    while (blocks.children.length > count) blocks.lastChild.remove();
    while (blocks.children.length < count) blocks.append(document.createElement('i'));
    const why = count === 2
      ? t('Too much volume takes one set off next week’s plan.', 'Bei zu viel Volumen fällt nächste Woche ein Satz weg.')
      : count === 4
      ? t('Crescive Fit adds one bench press set for your chest next week.', 'Für etwas mehr Brusttraining kommt ein Satz Bankdrücken dazu.')
      : t('The volume felt right, so the number of sets stays the same.', 'Das Volumen war genau richtig. Es bleibt bei drei Sätzen.');
    $('.explain').textContent = `${setCount(count)}. ${why}`;
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-act]');
    if (button && !button.closest('dialog')) act(button.dataset.act, button);
    const option = event.target.closest('[data-volume]');
    if (option) compare(Number(option.dataset.volume));
  });

  const menu = $('.menu');
  function expand(open) {
    $('.header-inner').classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.onclick = () => {
    const opening = menu.getAttribute('aria-expanded') !== 'true';
    expand(opening);
    if (opening) $('#navigation a').focus({preventScroll:true});
  };
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) expand(false);
  });
  document.addEventListener('click', e => { if(!menu.contains(e.target)) expand(false); });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { expand(false); menu.focus(); }
  });

  // The open item has its own real screen on mobile and without JavaScript.
  const features = all('.features details');
  function showFeature(feature) {
    const frame = $('.frame',feature).cloneNode(true);
    $('img',frame).loading = 'eager';
    $('.gallery').replaceChildren(frame);
  }
  features.forEach(feature => {
    feature.ontoggle = () => {
      if (!feature.open) {
        if (!features.some(item => item.open)) showFeature(features[0]);
        return;
      }
      features.forEach(other => { if(other !== feature) other.open = false; });
      showFeature(feature);
      if (matchMedia('(max-width:800px)').matches && feature.getBoundingClientRect().top < 0) {
        feature.scrollIntoView({block:'start',behavior:'instant'});
      }
    };
  });
  showFeature(features[0]);

  // Walk through the same rules with fixed times, never editing the live set.
  const tour = $('dialog');
  const steps = [
    [[], 'log', t('Log the second set.', 'Erfasse den zweiten Satz.'), t('The target is already there. Tap once to record 80 kg for 10 reps.', 'Das Ziel steht bereit. Ein Tipp erfasst 80 kg und 10 Wiederholungen.')],
    [['log'], 'skip', t('Rest starts right away.', 'Die Pause läuft.'), t('Add 30 seconds if you need them. We’ll skip to the next set.', 'Bei Bedarf ergänzt du 30 Sekunden. Wir springen direkt zum nächsten Satz.')],
    [['log','skip'], 'log', t('Finish the exercise.', 'Schliesse die Übung ab.'), t('Log the third set. It’s the only chest exercise in this workout.', 'Erfasse den dritten Satz. Bankdrücken ist heute die einzige Brustübung.')],
    [['log','skip','log'], 'volume:3', t('Room for more?', 'Geht noch mehr?'), t('Three sets felt a bit too little for the chest today. That’s your answer.', 'Drei Sätze für die Brust waren heute etwas zu wenig. Das ist deine Antwort.')],
    [['log','skip','log','volume:3'], null, t('One more set next week.', 'Nächste Woche ein Satz mehr.'), t('With automatic set changes on, your answer takes the sample workout from three sets to four.', 'Mit automatischer Satzanpassung werden aus drei Sätzen in diesem Beispiel vier.')]
  ];
  let index, paused, advance, countdown, seconds;
  const pause = $('.pause', tour);
  function playback(stop) {
    clearTimeout(advance);
    clearInterval(countdown);
    paused = stop;
    tour.classList.toggle('paused', paused);
    const ended = index === steps.length-1;
    pause.textContent = ended ? t('Replay','Wiederholen') : paused ? t('Play','Start') : 'Pause';
    if (!paused && !ended) {
      advance = setTimeout(() => slide(index + 1), 4000);
      const timer = $('[data-clock]', tour);
      if (timer) {
        countdown = setInterval(() => {
          seconds = Math.max(0, seconds - 1);
          timer.textContent = time(seconds);
          $('.clock i', tour).style.setProperty('--time', seconds / 1.2 + '%');
        }, 1000);
      }
    }
  }
  function slide(i) {
    index = i;
    seconds = 120;
    const [actions, cue, title, caption] = steps[i];
    const sample = actions.reduce((s, a) => Workout.step(s,a,0), Workout.start());
    $('.face',tour).innerHTML = face(sample, 120, true);
    if (cue) $(`[data-act="${cue}"]`,tour).classList.add('cue');
    $('#tour-title').textContent = title;
    $('#tour-caption').textContent = caption;
    $('.back',tour).disabled = i === 0;
    $('.next',tour).textContent = i === steps.length-1 ? t('Try it','Testen') : t(`Next · ${i+1}/${steps.length}`,`Weiter · ${i+1}/${steps.length}`);
    playback(paused);
  }
  $('.tour-open').onclick = () => { paused = motion.matches; slide(0); tour.showModal(); };
  pause.onclick = () => {
    if (index === steps.length - 1) { paused = motion.matches; slide(0); }
    else playback(!paused);
  };
  $('.back',tour).onclick = () => { paused = true; slide(index-1); };
  $('.next',tour).onclick = () => {
    if(index < steps.length - 1) { paused = true; slide(index+1); }
    else { tour.close(); location.hash = 'workout'; $('#workout').scrollIntoView(); }
  };
  $('.close',tour).onclick = () => tour.close();
  tour.addEventListener('close', () => { clearTimeout(advance); clearInterval(countdown); });
  tour.onclick = event => {
    if (event.target !== tour) return;
    const box = tour.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) tour.close();
  };
  motion.addEventListener('change', () => { if (motion.matches && tour.open) playback(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && tour.open) playback(true); });

  render(false);
  document.documentElement.classList.add('ready');
})();
