// tests/datevInvoiceExport.test.js — DATEV-EXTF aus Rechnungen (offline)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInvoiceDatevCsv } from '../services/datevInvoiceExport.js';

const rowsOf = (csv) => csv.trim().split('\r\n');

test('Ausgangsrechnung: Forderungen an Erlöse 19 %, brutto, EXTF-Header', () => {
  const csv = buildInvoiceDatevCsv([{
    invoice_number: 'INV-1', invoice_date: '2026-12-10', buyer_name: 'Kunde GmbH', direction: 'outbound',
    line_items: [{ description: 'Beratung', quantity: 2, unit_price: 100, vat_rate: 19 }],
  }], { orgName: 'Test GmbH' });
  const rows = rowsOf(csv);
  assert.ok(rows[0].startsWith('"EXTF";700;21;"Buchungsstapel"'));
  assert.ok(rows[0].includes(';20261210;20261210;'));   // Zeitraum = Belegdatum
  assert.equal(rows.length, 3);
  assert.ok(rows[2].startsWith('238,00;"H"'), rows[2]); // Erlös im Haben
  assert.ok(rows[2].includes(';8400;1400;'));           // an Forderungen (nicht Bank)
  assert.ok(rows[2].includes(';1012;"INV-1"'));
});

test('Ausgangsrechnung mit 19 % und 7 %: je Steuersatz eine Zeile', () => {
  const csv = buildInvoiceDatevCsv([{
    invoice_number: 'INV-2', invoice_date: '2026-12-01', direction: 'outbound',
    line_items: [
      { description: 'A', quantity: 1, unit_price: 100, vat_rate: 19 },
      { description: 'B', quantity: 1, unit_price: 100, vat_rate: 7 },
    ],
  }], { frame: 'skr04' });
  const rows = rowsOf(csv);
  assert.equal(rows.length, 4);
  assert.ok(rows.some(r => r.startsWith('119,00;"H"') && r.includes(';4400;1200;')));  // SKR04
  assert.ok(rows.some(r => r.startsWith('107,00;"H"') && r.includes(';4300;1200;')));
});

test('Eingangsrechnung: Wareneingang 19 % an Verbindlichkeiten, brutto', () => {
  const csv = buildInvoiceDatevCsv([{
    invoice_number: 'ER-9', seller_name: 'Lieferant AG', amount: 119, amount_net: 100,
    created_at: '2026-11-05T10:00:00Z',
  }], { direction: 'inbound' });
  const rows = rowsOf(csv);
  assert.equal(rows.length, 3);
  assert.ok(rows[2].startsWith('119,00;"S"'), rows[2]);   // Aufwand im Soll
  assert.ok(rows[2].includes(';3400;1600;'));
  assert.ok(rows[2].includes(';0511;'));                  // Fallback created_at
});
