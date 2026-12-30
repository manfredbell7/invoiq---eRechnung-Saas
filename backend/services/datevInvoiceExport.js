// services/datevInvoiceExport.js — DATEV-EXTF-Buchungsstapel direkt aus
// Ausgangs- und Eingangsrechnungen (ohne vorherige FI-Buchung).
//
// Kontierung über die Regeln der accountingEngine:
//   Ausgang:  Forderungen (Soll) an Erlöse (Haben)
//   Eingang:  Aufwand + Vorsteuer (Soll) an Verbindlichkeiten (Haben)
// buildDatevExtf schreibt auf Automatikkonten den Bruttobetrag, damit DATEV
// die Steuer beim Import nicht doppelt bucht.

import { computeTotals } from './taxEngine.js';
import {
  ACCOUNT_FRAMES, buildDatevExtf, postingForOutboundInvoice, postingForInboundInvoice,
} from './accountingEngine.js';

export const datevFrame = (frame) => (ACCOUNT_FRAMES.includes(frame) ? frame : 'skr03');

function lineItemsOf(invoice) {
  const raw = typeof invoice.line_items === 'string'
    ? JSON.parse(invoice.line_items || '[]') : (invoice.line_items || []);
  return raw.map(it => ({
    ...it,
    tax_code: it.tax_code || (parseFloat(it.vat_rate) === 7 ? 'S7' : parseFloat(it.vat_rate) === 0 ? 'E0' : 'S19'),
  }));
}

export function outboundEntry(invoice, frame = 'skr03') {
  const items = lineItemsOf(invoice);
  let breakdown;
  if (items.length) {
    breakdown = computeTotals(items).tax_breakdown;
  } else {
    // Fallback ohne Positionen: eine Steuergruppe aus den Kopfbeträgen
    const net = parseFloat(invoice.amount_net) || 0;
    const tax = parseFloat(invoice.amount_vat) || 0;
    const rate = net > 0 ? Math.round((tax / net) * 100) : 0;
    const code = rate === 7 ? 'S7' : rate === 0 ? 'E0' : 'S19';
    breakdown = [{ code, rate, net, tax, label: code }];
  }
  return postingForOutboundInvoice(invoice, breakdown, frame);
}

export function inboundEntry(inv, frame = 'skr03') {
  const entry = postingForInboundInvoice(inv, frame);
  if (!inv.invoice_date && inv.created_at) entry.entry_date = String(inv.created_at).slice(0, 10);
  return entry;
}

export function buildInvoiceDatevCsv(invoices, { direction = 'outbound', frame = 'skr03', from, to, orgName = '' } = {}) {
  const f = datevFrame(frame);
  const entries = (invoices || []).map(inv =>
    (direction === 'inbound' || inv.direction === 'inbound') ? inboundEntry(inv, f) : outboundEntry(inv, f));
  const dates = entries.map(e => e.entry_date).filter(Boolean).sort();
  return buildDatevExtf(entries, {
    frame: f,
    fromDate: from || dates[0],
    toDate: to || dates[dates.length - 1],
    orgName,
  });
}
