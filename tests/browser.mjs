import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import readline from 'node:readline';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { product } from '../src/product.ts';
import { chromium } from 'playwright-core';

let server, origin;
before(async () => {
  origin = process.env.APP_URL?.replace(/\/$/, '');
  if (!origin) {
    server = spawn(
      process.execPath,
      ['node_modules/@ccslabs/xtend/xtend-builder/bin/xt', 'serve', '--root', 'dist', '--port', '0'],
      { stdio: ['ignore', 'pipe', 'inherit'] }
    );
    const lines = readline.createInterface({ input: server.stdout });
    for await (const line of lines) {
      origin = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (origin) break;
    }
  }
  assert.ok(origin, 'App-URL verfügbar');
});
after(async () => {
  if (server && server.exitCode === null) {
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  }
});

async function fixture(t, width = 390, height = 844) {
  // Chromium rejects PWA installation in off-the-record browser contexts.
  // A fresh temporary profile keeps tests isolated and tests real installability.
  const profile = await mkdtemp(join(tmpdir(), 'rezapp-browser-'));
  let context;
  const errors = [];
  t.after(async () => {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
    assert.deepEqual(errors, []);
  });
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    viewport: { width, height },
    locale: 'de-DE'
  });
  context.on('page', (p) => p.on('pageerror', (err) => errors.push(err.message)));
  const page = await context.newPage();
  await page.goto(origin + '/');
  await page.getByRole('heading', { name: 'Dein Wochenplan', exact: true }).waitFor();
  return { context, page };
}
async function go(page, tab, title) {
  await page
    .getByRole('navigation', { name: 'Hauptnavigation' })
    .getByRole('link', { name: tab, exact: true })
    .click();
  await page.getByRole('heading', { name: title, exact: true }).waitFor();
}
const view = (page) => page.evaluate(() => window.XTendMaraca.model.getState('view'));
async function clickChanged(page, button) {
  const old = (await view(page)).rev;
  await button.click();
  await page.waitForFunction((n) => window.XTendMaraca?.model?.getState('view')?.rev > n, old, {
    timeout: 8000
  });
}
async function shortPlan(page) {
  await page.getByRole('link', { name: 'Plan erstellen', exact: true }).click();
  await page.getByLabel('Startdatum').fill('2026-12-07');
  await page.getByLabel('Zeitraum').selectOption('3');
  await page.getByLabel('Personen pro Mahlzeit').fill('1');
  await page.getByLabel('Abendessen', { exact: true }).uncheck();
  await clickChanged(page, page.getByRole('button', { name: 'Wochenplan generieren' }));
  await page.getByRole('heading', { name: 'Montag, 7. Dezember' }).waitFor();
  assert.equal((await view(page)).meals.length, 1);
}
async function state(page) {
  return page.evaluate(
    async () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('rezapp.demo', 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('households');
          const item = tx.objectStore('households').get('demo');
          item.onsuccess = () => resolve(item.result);
          tx.oncomplete = () => db.close();
        };
      })
  );
}

test('G-003: all five routes, keyboard navigation, install manifest and narrow/landscape layouts', async (t) => {
  const { page } = await fixture(t);
  const routes = [
    ['Start', 'Heute auf dem Tisch'],
    ['Einkauf', 'Deine Einkaufsliste'],
    ['Vorräte', 'Dein Vorrat'],
    ['Profil', 'Dein Ernährungsprofil'],
    ['Plan', 'Dein Wochenplan']
  ];
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1120, 700]
  ]) {
    await page.setViewportSize({ width, height });
    for (const [name, title] of routes) {
      await go(page, name, title);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.equal(overflow, false, title + ' bei ' + width);
    }
  }
  const link = page
    .getByRole('navigation', { name: 'Hauptnavigation' })
    .getByRole('link', { name: 'Vorräte' });
  await link.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'Dein Vorrat' }).waitFor();
  await page.goBack();
  await page.getByRole('heading', { name: 'Dein Wochenplan', exact: true }).waitFor();
  assert.ok(
    await page
      .locator('.photo img')
      .first()
      .evaluate((i) => i.complete && i.naturalWidth > 0)
  );
  const manifest = await page.evaluate(
    async () => await (await fetch(document.querySelector('link[rel=manifest]').href)).json()
  );
  assert.equal(manifest.name, product.name);
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512'));
  const session = await page.context().newCDPSession(page);
  assert.deepEqual((await session.send('Page.getAppManifest')).errors, []);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.deepEqual((await session.send('Page.getInstallabilityErrors')).installabilityErrors, []);
});

test('plan edits, favourites and profile conflicts go through the RMTX service actions', async (t) => {
  const { page } = await fixture(t);
  await shortPlan(page);
  await clickChanged(page, page.getByRole('button', { name: 'Als Favorit merken' }));
  await go(page, 'Start', 'Heute auf dem Tisch');
  await page.getByRole('link', { name: 'Favoriten', exact: true }).click();
  await page.waitForFunction(() => window.XTendMaraca.model.getState('view').favoriteOnly === true);
  await page.locator('.discover-card').filter({ hasText: 'Goldenes Linsen-Curry' }).waitFor();
  assert.equal(await page.locator('.discover-card').count(), 1);
  await go(page, 'Plan', 'Dein Wochenplan');
  await clickChanged(page, page.getByRole('button', { name: 'Tauschen' }));
  assert.equal((await view(page)).meals[0].recipe, 'pasta');
  await page.getByLabel('Weitere Planaktionen').click();
  await clickChanged(page, page.getByRole('button', { name: 'Fixieren' }));
  await go(page, 'Profil', 'Dein Ernährungsprofil');
  await page.getByLabel('Milcheiweiß', { exact: true }).check();
  await clickChanged(page, page.getByRole('button', { name: 'Profil speichern' }));
  await page.getByRole('alert').waitFor();
  await go(page, 'Plan', 'Dein Wochenplan');
  await page.getByRole('link', { name: 'Cremige Tomaten-Pasta', exact: true }).click();
  await page.getByText('Für dein Profil gesperrt', { exact: false }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Kochmodus öffnen' }).count(), 0);
});

test('offline reopen, undo, partial purchase and cooking update only confirmed inventory', async (t) => {
  const { context, page } = await fixture(t);
  await shortPlan(page);
  await go(page, 'Einkauf', 'Deine Einkaufsliste');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const pantry = (await state(page)).lots;
  const first = (await view(page)).items[0];
  await clickChanged(
    page,
    page.getByRole('button', { name: 'Einkaufsstatus ' + first.name, exact: true })
  );
  assert.deepEqual((await state(page)).lots, pantry);
  await context.setOffline(true);
  const reopened = await context.newPage();
  await reopened.goto(origin + '/#einkauf');
  await reopened.getByRole('heading', { name: 'Deine Einkaufsliste' }).waitFor();
  assert.equal((await view(reopened)).buy, true);
  await reopened.close();
  await page.reload();
  await page.getByRole('heading', { name: 'Deine Einkaufsliste' }).waitFor();
  assert.equal((await view(page)).buy, true);
  await page.getByText(/Offline · Änderungen bleiben/).waitFor();
  await clickChanged(page, page.getByRole('button', { name: 'Häkchen zurücknehmen' }));
  assert.equal((await view(page)).buy, false);
  const firstRow = page.locator('.shopping-row').first();
  await firstRow.getByText('Menge anpassen', { exact: true }).click();
  await firstRow.getByRole('spinbutton').fill('1');
  await clickChanged(page, firstRow.getByRole('button', { name: 'Menge markieren' }));
  await clickChanged(page, page.getByRole('button', { name: 'Kauf bestätigen' }));
  const partial = await state(page);
  assert.equal(partial.journal[0].lines[0].qty, 1);
  assert.ok((await view(page)).items.some((x) => x.id === first.id));
  for (const x of (await view(page)).items)
    await clickChanged(
      page,
      page.getByRole('button', { name: 'Einkaufsstatus ' + x.name, exact: true })
    );
  await clickChanged(page, page.getByRole('button', { name: 'Kauf bestätigen' }));
  assert.equal((await view(page)).count, 0);
  await go(page, 'Plan', 'Dein Wochenplan');
  await page.getByRole('link', { name: 'Goldenes Linsen-Curry', exact: true }).click();
  await page.getByRole('link', { name: 'Kochmodus öffnen' }).click();
  await page.getByRole('spinbutton', { name: 'Minuten' }).fill('3');
  await clickChanged(page, page.getByRole('button', { name: 'Timer starten' }));
  await page.reload();
  await page.getByRole('heading', { name: 'Küchentimer' }).waitFor();
  assert.equal((await view(page)).timers.length, 1);
  await page.getByRole('link', { name: 'Nächster Schritt' }).click();
  await page.getByText('Schritt 2 von 3').waitFor();
  await page.getByRole('link', { name: 'Nächster Schritt' }).click();
  await clickChanged(page, page.getByRole('button', { name: 'Kochen bestätigen' }));
  await page.getByText('Bereits gekocht', { exact: true }).waitFor();
  await context.setOffline(false);
  await page.reload();
  await page.getByText('Bereits gekocht', { exact: true }).waitFor();
  const saved = await state(page);
  assert.equal(saved.journal.filter((x) => x.kind === 'cook').length, 1);
  assert.ok(saved.journal.every((e) => e.sync === 'pending'));
  assert.equal(saved.journal.filter((x) => x.kind === 'purchase').length, 2);
});

test('two tabs detect stale inventory edits before saving', async (t) => {
  const { context, page } = await fixture(t);
  await go(page, 'Vorräte', 'Dein Vorrat');
  const second = await context.newPage();
  await second.goto(origin + '/#vorraete');
  await second.getByRole('heading', { name: 'Dein Vorrat' }).waitFor();
  for (const p of [page, second]) {
    const f = p.locator('form[data-form="stock"]');
    await f.locator('select').selectOption('tomato');
    await f.getByRole('spinbutton').fill('50');
  }
  await clickChanged(page, page.getByRole('button', { name: 'Bestand ergänzen' }));
  await second.getByRole('button', { name: 'Bestand ergänzen' }).click();
  await second.getByText(/anderer Tab hat den Stand geändert/).waitFor();
  assert.equal(
    (await state(second)).lots.filter((x) => x.food === 'tomato').reduce((n, l) => n + l.qty, 0),
    450
  );
});
