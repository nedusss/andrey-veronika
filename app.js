const cover = document.querySelector('#cover');
const invitation = document.querySelector('#invitation');
const openLetter = document.querySelector('#open-letter');
const soundtrack = document.querySelector('#soundtrack');
const music = document.querySelector('#music');
function updateMusicButtonSize() {
  music.classList.toggle('music-compact', window.scrollY > 24);
}

window.addEventListener('scroll', updateMusicButtonSize, { passive: true });
window.addEventListener('pageshow', updateMusicButtonSize);
const film = document.querySelector('#film');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function updateMusicButton() {
  const playing = !soundtrack.paused;
  const label = playing ? 'Выключить музыку' : 'Включить музыку';
  music.setAttribute('aria-pressed', String(playing));
  music.setAttribute('aria-label', label);
  music.querySelector('span').textContent = label;
}

soundtrack.addEventListener('play', updateMusicButton);
soundtrack.addEventListener('pause', updateMusicButton);
soundtrack.volume = 0.55;

const hero = film.closest('.hero');
const heroPhoto = hero.querySelector('.hero-photo');
const root = document.documentElement;

openLetter.addEventListener('click', async () => {
  openLetter.disabled = true;
  soundtrack.play().catch(updateMusicButton);
  if (!reducedMotion.matches) {
    cover.classList.add('illuminated');
    const lights = cover.getAnimations({ subtree: true }).filter(animation =>
      ['sprig-glow', 'seal-glow'].includes(animation.animationName)
    );
    await Promise.allSettled(lights.map(animation => animation.finished));
    root.classList.add('unsealing');
    cover.classList.add('opening');
    const revealAnimations = [...cover.getAnimations({ subtree: true }), ...heroPhoto.getAnimations()];
    await Promise.allSettled(revealAnimations.map(animation => animation.finished));
  }

  root.classList.remove('sealed', 'unsealing');
  invitation.inert = false;
  music.hidden = false;
  cover.hidden = true;
  if (!reducedMotion.matches) {
    film.play().catch(() => {});
    hero.classList.add('playing');
  }
  document.querySelectorAll('[data-ornament]').forEach(ornament => ornamentObserver.observe(ornament));
  requestAnimationFrame(() => invitation.querySelector('h1').focus({ preventScroll: true }));
}, { once: true });

music.addEventListener('click', () => {
  music.classList.add('music-compact');
  if (soundtrack.paused) soundtrack.play().catch(updateMusicButton);
  else soundtrack.pause();
});

const wedding = new Date('2027-07-16T15:30:00+03:00');
const julyStart = new Date(Date.UTC(2027, 6, 1));
const offset = (julyStart.getUTCDay() + 6) % 7;
const calendar = document.querySelector('#calendar');
for (let index = 0; index < offset + 31; index += 7) {
  const row = calendar.insertRow();
  for (let column = 0; column < 7; column++) {
    const cell = row.insertCell();
    const day = index + column - offset + 1;
    if (day === 16) {
      const date = document.createElement('time');
      date.dateTime = '2027-07-16';
      date.className = 'calendar-mark';
      date.setAttribute('aria-label', '16 июля, день свадьбы');
      date.textContent = day;
      cell.append(date);
    } else if (day >= 1 && day <= 31) {
      cell.textContent = day;
    }
  }
}

const ringScene = document.querySelector('.ring-scene');
const ringObserver = new IntersectionObserver(([entry]) => {
  if (entry.intersectionRatio >= 0.45 && !reducedMotion.matches) {
    ringScene.classList.add('in-view');
  } else if (!entry.isIntersecting) {
    ringScene.classList.remove('in-view');
  }
}, { threshold: [0, 0.45] });
ringObserver.observe(ringScene);

const ornamentObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= 0.35) {
      entry.target.classList.add('ornament-in-view');
    } else if (!entry.isIntersecting) {
      entry.target.classList.remove('ornament-in-view');
    }
  }
}, { threshold: [0, 0.35] });


const timeline = document.querySelector('.timeline');
const route = timeline.querySelector('#route');
const timelineHeart = timeline.querySelector('.timeline-heart');
const events = [...timeline.querySelectorAll('li')];

const eventObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= 0.6 && !reducedMotion.matches) {
      entry.target.classList.add('icon-in-view');
    } else if (!entry.isIntersecting) {
      entry.target.classList.remove('icon-in-view');
    }
  }
}, { threshold: [0, 0.6] });

for (const event of events) eventObserver.observe(event.querySelector('.event-icon'));

let routeLength = 0;
let heartFrame = 0;
let heartProgress;
let lastHeartFrame;

function scheduleTimelineHeart() {
  if (!heartFrame) heartFrame = requestAnimationFrame(moveTimelineHeart);
}

function moveTimelineHeart(now) {
  heartFrame = 0;
  if (!routeLength || reducedMotion.matches) {
    heartProgress = undefined;
    lastHeartFrame = undefined;
    return;
  }

  const { top, height } = timeline.getBoundingClientRect();
  const target = Math.max(0, Math.min(1, (document.documentElement.clientHeight * 0.55 - top) / height));
  const elapsed = lastHeartFrame === undefined ? 16 : Math.min(now - lastHeartFrame, 32);
  lastHeartFrame = now;
  heartProgress ??= target;
  heartProgress += (target - heartProgress) * (1 - Math.exp(-elapsed / 85));

  const moving = Math.abs(target - heartProgress) * routeLength > 0.35;
  if (!moving) heartProgress = target;
  const point = route.getPointAtLength(heartProgress * routeLength);
  timelineHeart.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
  if (moving) scheduleTimelineHeart();
  else lastHeartFrame = undefined;
}
function layoutTimeline() {
  const width = timeline.clientWidth;
  let previousX = width / 2;
  let previousY = 0;
  let path = `M${previousX} 0`;
  events.forEach((event, index) => {
    const x = width * (index % 2 ? 0.18 : 0.82);
    const y = event.offsetTop + event.offsetHeight / 2;
    const midpoint = (previousY + y) / 2;
    path += ` C${previousX} ${midpoint} ${x} ${midpoint} ${x} ${y}`;
    previousX = x;
    previousY = y;
  });
  route.setAttribute('d', path);
  routeLength = route.getTotalLength();
  scheduleTimelineHeart();
}

new ResizeObserver(layoutTimeline).observe(timeline);
addEventListener('scroll', scheduleTimelineHeart, { passive: true });
addEventListener('resize', scheduleTimelineHeart);
reducedMotion.addEventListener('change', scheduleTimelineHeart);

if (new URLSearchParams(location.search).get('note') === 'off') {
  document.querySelector('#adult-note').hidden = true;
}

const form = document.querySelector('#rsvp');
const partyChoice = form.querySelector('input[name=party]');
const companion = form.elements.companion;
const companionField = document.querySelector('#companion-field');
const response = document.querySelector('#response');
const drinkOptions = [...form.querySelectorAll('input[name=drinks]')];
const softOption = drinkOptions.find(option => option.value === 'soft');
const storageKey = 'andrey-veronika-rsvp-v1';
const sheetEndpoint = form.dataset.sheetEndpoint;
const submitButton = form.querySelector('button[type=submit]');
const responseKey = `${storageKey}:id`;
let responseId;

if (sheetEndpoint) {
  form.querySelector('.form-note').hidden = true;
  submitButton.textContent = 'Отправить ответ';
} else if (location.hostname === 'nedusss.github.io') {
  form.querySelector('.form-note').textContent = 'Анкета пока недоступна. Пожалуйста, зайдите позже.';
  submitButton.disabled = true;
}

function updateAttendance() {
  partyChoice.required = form.elements.attendance.value === 'yes';
  const withCompanion = partyChoice.required && form.elements.party.value === 'pair';
  companionField.hidden = !withCompanion;
  companion.disabled = !withCompanion;
  companion.required = withCompanion;
  companion.setCustomValidity('');
}

// Keep the keyboard and scroll position stable when tapping a choice while typing.
const touchInput = matchMedia('(pointer: coarse)');
const editingText = () => form.contains(document.activeElement) &&
  document.activeElement.matches('input[name="guest"], input[name="companion"], input[name="song"], textarea');

form.addEventListener('pointerdown', event => {
  if (touchInput.matches && editingText() && event.target.closest('.choice')) {
    event.preventDefault();
  }
});

form.addEventListener('click', event => {
  if (!event.isTrusted || event.detail === 0 || !touchInput.matches || !editingText()) return;
  const choice = event.target.closest('.choice');
  if (!choice || event.target.matches('input')) return;
  event.preventDefault();
  choice.querySelector('input').click();
});
form.addEventListener('change', event => {
  if (['attendance', 'party'].includes(event.target.name)) updateAttendance();
  if (event.target.name === 'drinks' && event.target.checked) {
    if (event.target === softOption) {
      drinkOptions.filter(option => option !== softOption).forEach(option => { option.checked = false; });
    } else {
      softOption.checked = false;
    }
  }
  response.textContent = '';
});

try {
  responseId = localStorage.getItem(responseKey);
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    form.elements.guest.value = saved.guest ?? '';
    form.elements.attendance.value = saved.attendance ?? '';
    form.elements.party.value = saved.party ?? '';
    form.elements.allergy.value = saved.allergy ?? '';
    form.elements.song.value = saved.song ?? '';
    companion.value = saved.companion ?? '';
    drinkOptions.forEach(option => { option.checked = saved.drinks?.includes(option.value) ?? false; });
  }
} catch {
  // The form remains available when a browser blocks local storage.
}
updateAttendance();

companion.addEventListener('input', () => companion.setCustomValidity(''));

form.elements.guest.addEventListener('input', () => {
  companion.setCustomValidity('');
  form.elements.guest.setCustomValidity('');
  response.textContent = '';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  const data = new FormData(form);
  const guest = data.get('guest').trim();
  if (!guest) {
    form.elements.guest.setCustomValidity('Введите имя и фамилию.');
    form.reportValidity();
    return;
  }
  const attendance = data.get('attendance');
  const confirmed = attendance === 'yes';
  const companionName = (data.get('companion') ?? '').trim();
  const guestNames = companionName ? `${guest} / ${companionName}` : guest;
  if (companion.required && (!companionName || guestNames.length > 120)) {
    companion.setCustomValidity(companionName
      ? 'Сократите имена. Вместе они должны занимать до 117 символов.'
      : 'Введите имя и фамилию спутника.');
    form.reportValidity();
    return;
  }
  const reply = {
    companion: companionName,
    song: confirmed ? data.get('song').trim() : '',
    guest,
    attendance,
    party: confirmed ? data.get('party') : null,
    drinks: confirmed ? data.getAll('drinks') : [],
    allergy: confirmed ? data.get('allergy').trim() : ''
  };
  if (sheetEndpoint) {
    submitButton.disabled = true;
    response.textContent = 'Отправляем ответ…';
    try {
      responseId ||= crypto.randomUUID();
      try {
        localStorage.setItem(responseKey, responseId);
      } catch {
        // Keep the response ID in memory if browser storage is unavailable.
      }
      const result = await fetch(sheetEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ ...reply, guest: guestNames, id: responseId }),
        signal: AbortSignal.timeout(25000)
      });
      if (!result.ok || (await result.json()).ok !== true) throw new Error('Unconfirmed response');
    } catch {
      response.textContent = 'Не удалось отправить ответ. Попробуйте ещё раз.';
      return;
    } finally {
      submitButton.disabled = false;
    }
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(reply));
    response.textContent = sheetEndpoint
      ? 'Спасибо! Ваш ответ отправлен.'
      : 'Спасибо! Ваш ответ сохранён в этом браузере.';
  } catch {
    response.textContent = sheetEndpoint
      ? 'Спасибо! Ваш ответ отправлен.'
      : 'Сохранить ответ не удалось. Проверьте настройки браузера.';
  }
});

const clock = document.querySelector('#clock');
const counters = ['дн.', 'ч.', 'мин.', 'сек.'].map(label => {
  const unit = document.createElement('span');
  const number = document.createElement('strong');
  unit.append(number, label);
  clock.append(unit);
  return number;
});

function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((wedding - Date.now()) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  counters.forEach((counter, index) => {
    const value = String(values[index]).padStart(2, '0');
    if (counter.textContent !== value) counter.textContent = value;
  });
  if (seconds > 0) setTimeout(updateCountdown, 1000 - Date.now() % 1000);
}
updateCountdown();
