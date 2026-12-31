// tests/inboundAddress.test.js — personalisierte e-Rechnungs-Adressen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugifyCompanyName, generateInboundEmailSlug, buildInboundAddress, isUniqueViolation, INBOUND_DOMAIN, RESERVED_SLUGS, slugMatchesName, ensureInboundEmailSlug } from '../lib/inboundAddress.js';

test('Firmenname wird E-Mail-sicher normalisiert', () => {
  assert.equal(slugifyCompanyName('Test GmbH'), 'test-gmbh');
  assert.equal(slugifyCompanyName('Müller & Söhne KG'), 'mueller-soehne-kg');
  assert.equal(slugifyCompanyName('Straußenhof Größenwahn'), 'straussenhof-groessenwahn');
  assert.equal(slugifyCompanyName('  --Weird__Name!!  '), 'weird-name');
});

test('lange Firmennamen werden an einer Wortgrenze gekürzt', () => {
  const slug = slugifyCompanyName('Sehr Lange Firmenbezeichnung Und Noch Länger GmbH & Co. KG');
  assert.equal(slug, 'sehr-lange-firmenbezeichnung-und-noch-laenger-gmbh');
  assert.ok(slugifyCompanyName('x'.repeat(80)).length <= 50);
});

test('Akzente werden zu Grundbuchstaben', () => {
  assert.equal(slugifyCompanyName('Café Française'), 'cafe-francaise');
  assert.equal(slugifyCompanyName('Mu\u0308ller'), 'mueller');
});

test('slugMatchesName erkennt passende und veraltete Adressen', () => {
  assert.equal(slugMatchesName('apple', 'Apple'), true);
  assert.equal(slugMatchesName('apple-2', 'Apple'), true);
  assert.equal(slugMatchesName('apple-a1b2c3', 'Apple'), true);
  assert.equal(slugMatchesName('invoiq-2', 'Monopoly Test GmbH'), false);
  assert.equal(slugMatchesName('apple-store', 'Apple'), false);
  assert.equal(slugMatchesName(null, 'Apple'), false);
});

const fakeStore = (taken = []) => ({
  saved: [],
  isInboundSlugTaken: async (s) => taken.includes(s),
  async updateOrg(id, patch) { this.saved.push(patch); },
});

test('Umbenennung: neue Adresse, alle früheren bleiben Alias', async () => {
  const org = { id: '1', name: 'Monopoly Test GmbH', inbound_email_slug: 'invoiq-2', inbound_email_slug_legacy: 'invoiq-96d252', inbound_email_aliases: [] };
  const store = fakeStore();
  assert.equal(await ensureInboundEmailSlug(org, store), 'monopoly-test-gmbh');
  assert.deepEqual([...org.inbound_email_aliases].sort(), ['invoiq-2', 'invoiq-96d252']);
  org.name = 'Zweite Firma';
  await ensureInboundEmailSlug(org, store);
  assert.ok(org.inbound_email_aliases.includes('monopoly-test-gmbh'));
  org.name = 'Monopoly Test GmbH'; // zurückbenannt → alte Adresse wieder aktiv
  assert.equal(await ensureInboundEmailSlug(org, store), 'monopoly-test-gmbh');
  assert.ok(!org.inbound_email_aliases.includes('monopoly-test-gmbh'));
});

test('Adresse eines anderen Mandanten (auch früherer Alias) wird nicht vergeben', async () => {
  const org = { id: '1', name: 'Apple', inbound_email_slug: 'alt', inbound_email_aliases: [] };
  assert.equal(await ensureInboundEmailSlug(org, fakeStore(['apple'])), 'apple-2');
});

test('unveränderter Name schreibt nichts', async () => {
  const org = { id: '1', name: 'Apple', inbound_email_slug: 'apple-3' };
  const store = fakeStore();
  assert.equal(await ensureInboundEmailSlug(org, store), 'apple-3');
  assert.equal(store.saved.length, 0);
});

test('Leerer/unbrauchbarer Name fällt auf "firma" zurück', () => {
  assert.equal(slugifyCompanyName(''), 'firma');
  assert.equal(slugifyCompanyName('!!!'), 'firma');
  assert.equal(slugifyCompanyName(null), 'firma');
});

test('erster Versuch liefert den sauberen Slug ohne Suffix', () => {
  assert.equal(generateInboundEmailSlug('Apple'), 'apple');
  assert.equal(generateInboundEmailSlug('Test GmbH'), 'test-gmbh');
  assert.equal(generateInboundEmailSlug('Test GmbH', 0), 'test-gmbh');
});

test('Kollisionen werden nummeriert: firma → firma-2 → firma-3 …', () => {
  assert.equal(generateInboundEmailSlug('Apple', 1), 'apple-2');
  assert.equal(generateInboundEmailSlug('Apple', 2), 'apple-3');
  assert.equal(generateInboundEmailSlug('Apple', 8), 'apple-9');
});

test('nach vielen Kollisionen greift ein Zufallssuffix (Registrierung hängt nie)', () => {
  assert.match(generateInboundEmailSlug('Apple', 9), /^apple-[0-9a-f]{6}$/);
  const slugs = new Set(Array.from({ length: 30 }, () => generateInboundEmailSlug('Apple', 20)));
  assert.equal(slugs.size, 30);
});

test('reservierte Namen bekommen nie die suffixlose Adresse', () => {
  for (const bad of ['Postmaster', 'admin', 'INFO', 'noreply', 'invoiq']) {
    const slug = generateInboundEmailSlug(bad, 0);
    assert.ok(!RESERVED_SLUGS.has(slug), `${bad} → ${slug} darf nicht reserviert sein`);
  }
  assert.equal(generateInboundEmailSlug('admin', 0), 'admin-2');
});

test('vollständige Adresse nutzt die Inbound-Domain', () => {
  assert.equal(buildInboundAddress('test-gmbh'), `test-gmbh@${INBOUND_DOMAIN}`);
  assert.equal(buildInboundAddress(null), null);
  assert.equal(buildInboundAddress(''), null);
});

test('Unique-Verletzungen werden erkannt', () => {
  assert.equal(isUniqueViolation(new Error('duplicate key value violates unique constraint "organizations_inbound_email_slug_idx"')), true);
  assert.equal(isUniqueViolation(new Error('[db/createOrg] duplicate key value')), true);
  assert.equal(isUniqueViolation(new Error('connection refused')), false);
  assert.equal(isUniqueViolation(null), false);
});
