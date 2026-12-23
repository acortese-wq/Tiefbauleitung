import { describe, it, expect } from 'vitest';
import { access } from 'node:fs/promises';
import sharp from 'sharp';
import { bildPfad, referenzobjekte, rueckfallPfad } from '../../src/data/referenzobjekte';

const fehlende = async (pfade: string[]) => {
  const da = await Promise.all(pfade.map((p) => access(`public${p}`).then(() => true, () => false)));
  return pfade.filter((_, i) => !da[i]);
};

describe('Bilder der Referenzobjekte', () => {
  it('alle Grössen sind vorhanden', async () => {
    const pfade = referenzobjekte.flatMap((o) => o.bilder).flatMap((b) => [bildPfad(b.datei, 400), bildPfad(b.datei, 960), rueckfallPfad(b.datei)]);
    expect(pfade.length).toBeGreaterThan(300);
    expect(await fehlende(pfade)).toEqual([]);
  });
  it('das erste Bild jedes Objekts hat die Zwischengrösse 640 px; sonst «npm run referenzbilder» ausführen', async () => {
    const pfade = referenzobjekte.filter((o) => o.bilder.length).map((o) => bildPfad(o.bilder[0].datei, 640));
    expect(await fehlende(pfade)).toEqual([]);
    const breiten = await Promise.all(pfade.map(async (p) => (await sharp(`public${p}`).metadata()).width));
    expect(breiten.filter((b) => b !== 640)).toEqual([]);
  });
});
