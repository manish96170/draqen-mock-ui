import { describe, it, expect } from 'vitest';
import { translate } from './compile.js';

describe('i18n', () => {
  it('substitutes terms with lowercase', () => expect(translate('nav.my_issues', {}, 'en')).toBe('My issues'));
  it('plural + term', () => {
    expect(translate('list.bulk.selected', { count: 1 }, 'en')).toBe('1 issue selected');
    expect(translate('list.bulk.selected', { count: 3 }, 'fr')).toBe('3 tickets sélectionnés');
  });
  it('honours renamed terms', () => expect(translate('create.new_issue', {}, 'en', { issue: ['Ticket', 'Tickets'] })).toBe('New ticket'));
  it('falls back to en', () => expect(translate('nav.teams', {}, 'es')).toBe('Equipos'));
});
