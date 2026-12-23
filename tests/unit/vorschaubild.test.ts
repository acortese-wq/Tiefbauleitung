import { describe, it, expect } from 'vitest';
import { access } from 'node:fs/promises';
import sharp from 'sharp';
import { person } from '../../src/data/person';

// Das Vorschaubild trägt Text als Pixel; Textprüfungen der Seite sehen ihn nicht. Deshalb steht er zusätzlich als
// Beschreibung in der Datei und wird hier mit den aktuellen Angaben verglichen.
describe('Vorschaubild zum Teilen (LinkedIn, WhatsApp, Teams)', () => {
  it('zeigt die aktuelle Funktion; sonst «npm run vorschaubild» ausführen', async () => {
    const m = await sharp('public/vorschaubild.png').metadata();
    expect([m.width, m.height]).toEqual([1200, 630]);
    const text = m.exif?.toString('latin1') ?? '';
    expect(text).toContain(`${person.name} | ${person.rolle} | ${person.ort}`);
    expect(text).not.toMatch(/Bauingenieur/);
  });
  it('das alte Bild mit «Bauingenieur» ist entfernt', async () => {
    await expect(access('public/og-bild.png')).rejects.toThrow();
  });
});
