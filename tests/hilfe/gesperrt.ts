import { createHash } from 'node:crypto';

// Begriffe, die auf der Webseite nicht vorkommen dürfen, nur als Prüfsumme: Die Listen selbst sollen nichts verraten.
// Neuen Begriff (ein oder zwei Wörter, klein geschrieben, ohne Satzzeichen) ergänzen: pruefsumme('…')

/** Auf allen Seiten */
const UEBERALL = new Set([
  '007b9f832f10c637', '12fdfcc5b89deab7', '1e738ff05b9aad81', '3b5ac25d3f9997bd', '49b68624177460d3',
  '5d06f3d659f9503f', '748bf0cfc3a8591b', '8c8e68c3787ab2ef', 'bf9b2a4b7ad0a02e', 'ebec89f68aec97b5',
  'fdbb113df60ec05d',
]);

/** Personen in den Referenzobjekten: Genannt werden nur Firmen */
export const PERSONEN = new Set([
  '019284524da46fdb', '047e01383300c10a', '1131f4dc0662b303', '18a5c1a1539c9e4b', '1b994c4d54489ff9',
  '3a7fb524258fd5ef', '45f128aeef3286f5', '47e921547a45a287', '51f849b7924abf9e', '58986ff57c7ab455',
  '62dac93cbb200858', '70015912ec27118a', '8f289e383d091c14', '9a654c6e64e8fee4', '9b1f16ff19a9445b',
  'a2c9021d8ea07494', 'a768eaadafe5d4e7', 'aa9ce6259aa0fe82', 'b55e7bf78581d7d5', 'b7240d749eef07ea',
  'bad4266ec092fed5', 'bc4cbbdfa3d9ec36', 'bee9020dfd1ab518', 'c2a086192ea154d1', 'c37d60451317ed22',
  'cffbb7dae936b50a', 'ed5f8d284ad147b6', 'fa55b3ba08c348e8',
]);

/** Unterzeichnende der Arbeitszeugnisse */
export const UNTERZEICHNENDE = new Set([
  '2ec1d9b4925dc0c7', 'f5b6ca6bc3753ce8',
]);

/** Nicht im Werkzeugkasten aufgeführt */
export const WERKZEUGE = new Set([
  '97efcfcaf7c9a6b3', 'b5c436e5e36817ef', 'ba31f601eaf59686', 'ce54e1f7ab39a906',
]);

/** Vertrauliche Angaben zur Fallstudie Trennungskompass */
export const FALLSTUDIE = new Set([
  '05ca55d1fc6c1a1b', '20d9de390f9e53c6', '671b886df6344c66', 'da660928d131dc0c',
]);

export const pruefsumme = (begriff: string) => createHash('sha256').update(begriff).digest('hex').slice(0, 16);

/** Gesperrte Begriffe im Text: einzelne Wörter und Wortpaare, Gross- und Kleinschreibung egal */
export function gesperrteBegriffe(text: string, liste = UEBERALL): string[] {
  const woerter = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const paare = woerter.slice(1).map((w, i) => `${woerter[i]} ${w}`);
  return [...new Set([...woerter, ...paare])].filter((b) => liste.has(pruefsumme(b)));
}
