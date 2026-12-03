import './status.mjs';
import app from './xtend.maraca.mjs';
import { createNativeFabric } from './runtime/xtend-maraca-native-view.mjs';
import { pages } from './view.ts';

const root = document.querySelector('[data-maraca-root]');
const status = document.querySelector('x-rezapp-status');
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('rezapp.demo.v1') : null;
const fabric = createNativeFabric();
let serial = Promise.resolve();
let shownPage;
let ready = false;
let timerWake;
function scheduleTimer() {
  clearTimeout(timerWake);
  const due = app.model.getState('view').nextTimer;
  if (due)
    timerWake = setTimeout(
      () => {
        status.announce('Ein Küchentimer ist abgelaufen.');
        openView();
      },
      Math.max(0, due - Date.now()) + 100
    );
}
function route() {
  const [name, query = ''] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query),
    r = { page: pages.includes(name) ? name : 'plan' };
  for (const key of ['day', 'slot', 'id', 'filter', 'mode', 'q', 'step'])
    if (params.has(key)) r[key] = params.get(key);
  return r;
}
function enqueue(work) {
  const result = serial.then(work);
  serial = result.catch((error) => {
    status.announce(error?.message || 'Die Küche konnte nicht geöffnet werden.');
  });
  return result;
}
function openView(focus = false) {
  return enqueue(async () => {
    const r = route();
    await app.dispatchCommand('shell.open', { route: r });
    if (shownPage !== r.page || focus) {
      window.scrollTo(0, 0);
      if (shownPage) root.querySelector('h1')?.focus({ preventScroll: true });
    }
    shownPage = r.page;
    scheduleTimer();
  });
}
function change(intent, message, destination) {
  const command = { id: crypto.randomUUID(), revision: app.model.getState('view').rev, intent };
  return enqueue(async () => {
    await app.dispatchCommand('shell.change', { route: route(), command });
    const v = app.model.getState('view');
    if (!v.success) {
      status.announce(v.feedback);
      return;
    }
    scheduleTimer();
    channel?.postMessage(v.rev);
    status.announce(message);
    if (destination) location.hash = destination;
  });
}
root.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!ready || !button || button.disabled) return;
  const { action, slot, recipe, food, qty } = button.dataset;
  if (['swap', 'lock', 'remove'].includes(action)) {
    if (action === 'remove' && !confirm('Diese Mahlzeit aus dem Plan entfernen?')) return;
    change(
      { kind: action, slot },
      action === 'swap' ? 'Gericht ausgetauscht.' : 'Wochenplan aktualisiert.'
    );
  } else if (action === 'favorite') change({ kind: 'favorite', recipe }, 'Favoriten aktualisiert.');
  else if (action === 'check')
    change({ kind: 'check', food, qty: Number(qty) }, 'Einkaufsliste aktualisiert.');
  else if (action === 'timerStop')
    change({ kind: 'timerStop', timer: button.dataset.timer }, 'Timer entfernt.');
  else if (action === 'undo') change({ kind: 'undo' }, 'Letztes Häkchen zurückgenommen.');
  else if (action === 'buy')
    change({ kind: 'buy' }, 'Kauf lokal bestätigt. Der Vorrat wurde aktualisiert.');
  else if (action === 'cook')
    change(
      { kind: 'cook', slot },
      'Kochabschluss und Verbrauch lokal gespeichert.',
      '#rezept?slot=' + encodeURIComponent(slot)
    );
});
root.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!ready) return;
  const form = event.target,
    data = new FormData(form),
    get = (k) => String(data.get(k) ?? ''),
    all = (k) => data.getAll(k).map(String);
  switch (form.dataset.form) {
    case 'plan': {
      const b = get('budget').trim();
      change(
        {
          kind: 'plan',
          settings: {
            start: get('start'),
            days: Number(get('days')),
            people: Number(get('people')),
            meals: all('meals'),
            budget: b === '' ? null : Math.round(Number(b) * 100)
          }
        },
        'Dein Plan ist bereit.',
        '#plan?day=' + get('start')
      );
      break;
    }
    case 'profile':
      change(
        {
          kind: 'profile',
          profile: {
            diet: get('diet'),
            allergens: all('allergen'),
            excluded: all('exclude'),
            devices: all('device')
          }
        },
        'Demoprofil gespeichert.'
      );
      break;
    case 'check':
      change(
        { kind: 'check', food: form.dataset.food, qty: Number(get('qty')) },
        'Tatsächliche Menge markiert.'
      );
      break;
    case 'manual':
      change(
        { kind: 'manual', food: get('food'), qty: Number(get('qty')) },
        'Position zur Einkaufsliste hinzugefügt.'
      );
      break;
    case 'stock':
      change(
        { kind: 'stock', food: get('food'), qty: Number(get('qty')), useBy: get('useBy') || null },
        'Vorrat lokal ergänzt.'
      );
      break;
    case 'adjust':
      change(
        { kind: 'adjust', lot: form.dataset.lot, qty: Number(get('qty')) },
        'Chargenbestand korrigiert.'
      );
      break;
    case 'timerStart':
      change(
        { kind: 'timerStart', recipe: form.dataset.recipe, minutes: Number(get('minutes')) },
        'Küchentimer gestartet.'
      );
      break;
    case 'move':
      change(
        { kind: 'move', slot: form.dataset.slot, to: get('to') },
        'Mahlzeiten verschoben.',
        '#plan?day=' + get('to').slice(0, 10)
      );
      break;
    case 'search': {
      const next = new URLSearchParams();
      if (route().filter) next.set('filter', route().filter);
      if (get('q').trim()) next.set('q', get('q').trim());
      location.hash = 'vorraete?' + next.toString();
      break;
    }
  }
});
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  document.getElementById('inhalt')?.focus();
});
window.addEventListener('hashchange', () => {
  if (ready) {
    status.announce('');
    openView();
  }
});
channel?.addEventListener('message', () => {
  if (ready)
    status.announce(
      'Ein anderer Tab hat Änderungen gespeichert. Beim nächsten Öffnen wird der Stand geladen.'
    );
});
try {
  await app.boot({ root, fabric });
  await openView();
  if (!app.model.getState('view').ready) throw new Error('Lokaler Speicher nicht verfügbar.');
  ready = true;
} catch {
  status.announce(
    'Die Demo konnte nicht starten. Bitte lokalen Speicher zulassen und die Seite erneut öffnen.'
  );
} finally {
  document.querySelector('#loading')?.remove();
}
