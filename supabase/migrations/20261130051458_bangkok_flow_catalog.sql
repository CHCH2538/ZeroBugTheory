-- Bangkok Flow service catalog. Adapted from bangkok-flow-catalog/db/schema.sql.
-- No PostGIS, no jurisdictions, no SQL lookup functions, no pgvector: location never reaches the server.
-- RLS on every table with no policy on purpose: only the server's secret key reads or writes.

create table if not exists agencies (
  id          text primary key,
  name        text not null,
  type        text not null check (type in ('district_office','express_point','police_station','online_channel','hotline','transport_office')),
  parent      text,
  hotline     text,
  website     text,
  notes       text
);

create table if not exists offices (
  id                text primary key,
  agency_id         text not null references agencies(id),
  name              text not null,
  division          text,
  district          text,
  address           text,
  phone             text,
  hours_text        text,
  place_query       text not null,
  place_id          text,
  lat               double precision,
  lng               double precision,
  list_verified     boolean not null default false,
  contact_verified  boolean not null default false,
  source_url        text,
  notes             text
);
create index if not exists offices_agency_idx on offices(agency_id);

create table if not exists services (
  id                    text primary key,
  name                  text not null,
  agency_id             text not null references agencies(id),
  alt_agency_ids        text[] not null default '{}',
  keywords              text[] not null default '{}',
  example_utterances    text[] not null default '{}',
  office_rule           text not null check (office_rule in ('jurisdiction_of_incident','any_office','district_of_destination','online_first')),
  office_rule_note      text,
  online                jsonb not null,
  booking               jsonb,
  open_hours            text,
  fee_thb               jsonb,
  fee_note              text,
  est_minutes_at_office int,
  deadline              text,
  reminder_rules        jsonb,
  eligibility_rules     jsonb,
  pre_steps             jsonb not null default '[]',
  documents             jsonb not null default '[]',
  info_to_remember      jsonb not null default '[]',
  steps                 jsonb not null default '[]',
  sources               text[] not null default '{}',
  verified_level        text not null,
  last_verified         date not null
);

create table if not exists service_links (
  from_service_id text not null references services(id),
  to_service_id   text not null references services(id),
  condition       text,
  primary key (from_service_id, to_service_id)
);

create table if not exists hotlines (
  number     text primary key,
  name       text not null,
  use_when   text,
  emergency  boolean not null default false,
  source     text
);

alter table agencies      enable row level security;
alter table offices       enable row level security;
alter table services      enable row level security;
alter table service_links enable row level security;
alter table hotlines      enable row level security;
