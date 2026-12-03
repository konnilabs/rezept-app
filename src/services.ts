import { defineAppServices, service } from '@ccslabs/xtend/maraca/app-services';
import { household } from './storage.ts';
import { today } from './domain/dates.ts';
import type { Command } from './domain/kitchen.ts';
import { projection } from './ui/view.ts';
import type { Route } from './ui/view.ts';

type Read = { route: Route };
type Write = Read & { command: Command };
type View = ReturnType<typeof projection> & { feedback: string; success: boolean };
export default defineAppServices({
  'rezapp.shell': service<Read, View>({
    kind: 'query',
    target: 'local',
    async invoke({ route }) {
      const day = today();
      return { ...projection(await household(day), route, day), feedback: '', success: true };
    }
  }),
  'rezapp.kitchen': service<Write, View>({
    kind: 'command',
    target: 'local',
    concurrency: 'serial',
    async invoke({ route, command }) {
      const day = today();
      try {
        return { ...projection(await household(day, command), route, day), feedback: '', success: true };
      } catch (error) {
        const feedback =
          error instanceof Error ? error.message : 'Änderung konnte nicht gespeichert werden.';
        return { ...projection(await household(day), route, day), feedback, success: false };
      }
    }
  })
});
