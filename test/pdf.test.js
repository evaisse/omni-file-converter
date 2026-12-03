import test from 'node:test';
import assert from 'node:assert';
import { jpegToPdf } from '../src/pdf.js';
import { detectLang } from '../src/i18n.js';

test('pdf structure and xref offsets', () => {
  const pdf = jpegToPdf(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 100, 200);
  const s = Buffer.from(pdf).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4'));
  assert.ok(s.trimEnd().endsWith('%%EOF'));
  assert.ok(s.includes('/MediaBox [0 0 75 150]'));
  const xref = s.indexOf('xref\n');
  assert.strictEqual(Number(/startxref\n(\d+)/.exec(s)[1]), xref);
  const offs = [...s.slice(xref).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]));
  offs.forEach((o, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, o)));
});

test('detectLang', () => {
  assert.strictEqual(detectLang({ language: 'fr-FR' }), 'fr');
  assert.strictEqual(detectLang({ language: 'de' }), 'en');
});
