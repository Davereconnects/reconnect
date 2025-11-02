/*
===============================================================================
Projekt: Reconnect – App Logik (Pastell)
Beschreibung: Viewport-Skalierung, Swipe, Wheel-Picker (Snap), Vorschläge, Freunde, Profil
Autor: [Dein Name]
Lizenz: MIT License
===============================================================================
*/

/* Viewport-Variablen setzen (fixiert UI-Chrome von mobilen Browsern) -------- */
function setViewportUnits() {
  document.documentElement.style.setProperty('--vw', `${window.innerWidth * 0.01}px`);
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}
setViewportUnits();
window.addEventListener('resize', setViewportUnits);

/* Tabs & Swipe -------------------------------------------------------------- */
const container = document.getElementById('tab-container');
const navButtons = Array.from(document.querySelectorAll('.nav-btn'));
let currentTab = 0;

function switchTab(index) {
  currentTab = index;
  container.style.transform = `translateX(-${index * 100}vw)`;
  navButtons.forEach(b => b.classList.remove('active'));
  navButtons[index].classList.add('active');
}

navButtons.forEach(btn => btn.addEventListener('click', () => {
  switchTab(parseInt(btn.dataset.index, 10));
}));

let startX = 0;
container.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
container.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) {
    if (dx < 0 && currentTab < 3) switchTab(currentTab + 1);
    if (dx > 0 && currentTab > 0) switchTab(currentTab - 1);
  }
});

/* Wheel-Picker: Tag | Stunde | Minute -------------------------------------- */
const dayPicker   = document.getElementById('day-picker');
const hourPicker  = document.getElementById('hour-picker');
const minutePicker= document.getElementById('minute-picker');

/* Hilfs: Spacer oben/unten, damit mittig eingerastet werden kann */
function addWheelSpacers(colEl, count = 2) {
  for (let i = 0; i < count; i++) {
    const sTop = document.createElement('div');
    sTop.className = 'picker-item';
    sTop.style.visibility = 'hidden';
    colEl.appendChild(sTop);
  }
}

function buildDayWheel(days = 7) {
  dayPicker.innerHTML = '';
  addWheelSpacers(dayPicker, 2);
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const it = document.createElement('div');
    it.className = 'picker-item';
    const wd = d.toLocaleDateString('de-DE', { weekday: 'short' }); // z. B. "Mo"
    const date = `${d.getDate()}.${d.getMonth() + 1}.`;
    it.innerHTML = `${wd}<br><small>${date}</small>`;
    dayPicker.appendChild(it);
  }
  addWheelSpacers(dayPicker, 2);
}

function buildHourWheel() {
  hourPicker.innerHTML = '';
  addWheelSpacers(hourPicker, 2);
  for (let h = 0; h < 24; h++) {
    const it = document.createElement('div');
    it.className = 'picker-item';
    it.textContent = String(h).padStart(2, '0') + ' h';
    hourPicker.appendChild(it);
  }
  addWheelSpacers(hourPicker, 2);
}

function buildMinuteWheel(step = 15) {
  minutePicker.innerHTML = '';
  addWheelSpacers(minutePicker, 2);
  for (let m = 0; m < 60; m += step) {
    const it = document.createElement('div');
    it.className = 'picker-item';
    it.textContent = String(m).padStart(2, '0') + ' m';
    minutePicker.appendChild(it);
  }
  addWheelSpacers(minutePicker, 2);
}

/* Snap-Logik: auf nächste Zeile einrasten */
function snapToNearest(colEl) {
  const rowH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--row-h'));
  const half = (colEl.clientHeight / 2);
  // Ziel: oberer Scroll so, dass ein Item-Zentrum in der Mitte liegt
  // current center index:
  const sc = colEl.scrollTop;
  const target = Math.round((sc + half - rowH/2) / rowH) * rowH;
  colEl.scrollTo({ top: target - (half - rowH/2), behavior: 'smooth' });
}

/* Ausgewählten Text auslesen */
function readSelected(colEl) {
  const rowH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--row-h'));
  const half = (colEl.clientHeight / 2);
  const sc = colEl.scrollTop;
  const idx = Math.round((sc + half - rowH/2) / rowH); // inkl. Spacer gerechnet
  const items = Array.from(colEl.querySelectorAll('.picker-item'));
  const el = items[idx] || null;
  return el ? el.textContent.trim() : '';
}

/* Picker bauen und initiale Positionen setzen */
buildDayWheel(7);
buildHourWheel();
buildMinuteWheel(15);

/* Auf aktuelle Zeit rasten */
(function initTimeSelection() {
  const now = new Date();
  // Stunde:
  const rowH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--row-h'));
  const half = hourPicker.clientHeight / 2;
  const targetH = (now.getHours() + 2) * rowH; // +2 wegen Spacer
  hourPicker.scrollTo({ top: targetH - (half - rowH/2) });
  // Minute (auf 15er Schritt runden)
  const step = 15;
  const mStep = Math.round(now.getMinutes() / step) * step;
  const targetM = ((mStep / step) + 2) * rowH;
  minutePicker.scrollTo({ top: targetM - (half - rowH/2) });
  // Tag = heute (Index 0)
  const targetD = (0 + 2) * rowH;
  const halfD = dayPicker.clientHeight / 2;
  dayPicker.scrollTo({ top: targetD - (halfD - rowH/2) });
})();

/* Scroll-Snapping mit kleinem Delay (wie native Wheels) */
let tDay, tHour, tMin;
dayPicker.addEventListener('scroll', () => { clearTimeout(tDay); tDay = setTimeout(() => snapToNearest(dayPicker), 80); }, { passive: true });
hourPicker.addEventListener('scroll', () => { clearTimeout(tHour); tHour = setTimeout(() => snapToNearest(hourPicker), 80); }, { passive: true });
minutePicker.addEventListener('scroll', () => { clearTimeout(tMin); tMin = setTimeout(() => snapToNearest(minutePicker), 80); }, { passive: true });

/* Vorschläge ---------------------------------------------------------------- */
const activityInput = document.getElementById('activity');
const discoverToggle = document.getElementById('discover-toggle');
const proposalList = document.getElementById('proposal-list');

document.getElementById('submit-btn').addEventListener('click', () => {
  const activity = activityInput.value.trim();
  if (!activity) { alert('Bitte Aktivität angeben.'); return; }

  // Ausgewählte Werte
  const dayTxt = readSelected(dayPicker);    // "Mo  ... 1.12."
  const hourTxt = readSelected(hourPicker);  // "13 h"
  const minTxt  = readSelected(minutePicker);// "15 m"

  const time = `${hourTxt.replace(' h','')}:${minTxt.replace(' m','').padStart(2,'0')}`;
  const reach = discoverToggle.checked ? 'Freunde + FoF' : 'Nur Freunde';

  // Platzhalter entfernen
  if (proposalList.firstElementChild && proposalList.firstElementChild.classList.contains('empty')) {
    proposalList.innerHTML = '';
  }

  // Karte erstellen
  const li = document.createElement('li');
  li.className = 'card';
  li.innerHTML = `
    <div class="proposal">
      <div class="meta">
        <div class="title">${activity}</div>
        <div class="sub">${dayTxt} – ${time} Uhr</div>
      </div>
      <div class="badge">${reach}</div>
    </div>
  `;
  proposalList.prepend(li);

  activityInput.value = '';
  switchTab(1); // zum Feed springen
});

/* Freunde: nur direkte Freunde anzeigen ------------------------------------ */
const contactSearch = document.getElementById('contact-search');
const contactList = document.getElementById('contact-list');

function renderContacts(filter = '') {
  contactList.innerHTML = '';
  const items = (window.contacts || [])
    .filter(c => c.friend === true)
    .filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));

  if (items.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Keine Freunde gefunden';
    contactList.appendChild(empty);
    return;
  }

  for (const c of items) {
    const li = document.createElement('li');
    li.className = 'card contact-card';
    li.innerHTML = `
      <div class="contact-left">
        <img class="avatar" src="${c.avatar}" alt="${c.name}" />
        <div>
          <div class="contact-name">${c.name}</div>
          <div class="contact-id">${c.id}</div>
        </div>
      </div>
      <button class="friend-btn" type="button" title="Bereits befreundet">Befreundet</button>
    `;
    contactList.appendChild(li);
  }
}

contactSearch.addEventListener('input', (e) => renderContacts(e.target.value));
renderContacts();

/* Profil: Bild-Upload & Vorschau ------------------------------------------- */
const avatarFile = document.getElementById('avatar-file');
const profileAvatar = document.getElementById('profile-avatar');

avatarFile.addEventListener('change', () => {
  const file = avatarFile.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => { profileAvatar.src = e.target.result; };
  reader.readAsDataURL(file);
});
