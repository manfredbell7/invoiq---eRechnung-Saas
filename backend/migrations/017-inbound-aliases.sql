-- 017: Empfangsadresse folgt dem Firmennamen
--
-- Wird eine Firma umbenannt, bekommt sie eine neue Adresse
-- ([firmenname]@rechnungen.invoiq.de). Alle früheren Adressen bleiben als
-- Alias empfangbar, damit bereits verteilte Adressen weiter funktionieren.
-- inbound_email_slug_legacy (Migration 015) fasste nur eine alte Adresse.

alter table organizations
  add column if not exists inbound_email_aliases text[] not null default '{}';

create index if not exists idx_orgs_inbound_aliases
  on organizations using gin (inbound_email_aliases);

update organizations
  set inbound_email_aliases = array[inbound_email_slug_legacy]
  where inbound_email_slug_legacy is not null
    and inbound_email_aliases = '{}';
