import { apply, initialKitchen } from './domain/kitchen.ts';
import type { Command, Kitchen } from './domain/kitchen.ts';

const database = 'rezapp.demo';
let opening: Promise<IDBDatabase> | undefined;
function open(): Promise<IDBDatabase> {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const req = indexedDB.open(database, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('households');
    req.onerror = () => {
      opening = undefined;
      reject(req.error);
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        opening = undefined;
      };
      resolve(db);
    };
  });
  return opening;
}
// Revision check, command, projection and journal share one cross-tab transaction.
export async function household(day: string, command?: Command, now = Date.now()): Promise<Kitchen> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('households', 'readwrite'),
      store = tx.objectStore('households');
    const req = store.get('demo');
    let state: Kitchen, issue: unknown;
    req.onsuccess = () => {
      try {
        const previous = req.result as Kitchen | undefined;
        if (previous && previous.schema !== 1)
          throw new Error('Datenversion wird von dieser App nicht unterstützt.');
        state = previous ?? initialKitchen(day);
        if (command) state = apply(state, command, day, now);
        if (state !== previous) store.put(state, 'demo');
      } catch (error) {
        issue = error;
        tx.abort();
      }
    };
    tx.oncomplete = () => resolve(state);
    tx.onabort = () => reject(issue ?? tx.error ?? new Error('Lokale Speicherung unterbrochen.'));
  });
}
