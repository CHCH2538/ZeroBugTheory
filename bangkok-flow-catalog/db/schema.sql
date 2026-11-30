-- Bangkok Flow — Service Catalog schema (PostgreSQL 15+ / Supabase + PostGIS)
-- Catalog tables are public read-only. User data (cases, reminders) is NOT here.

create extension if not exists postgis;

-- ---------- Agencies ----------
create table if not exists agencies (
  id          text primary key,
  name        text not null,
  type        text not null check (type in ('district_office','express_point','police_station','online_channel','hotline','transport_office')),
  parent      text,
  hotline     text,
  website     text,
  notes       text
);

-- ---------- Offices (physical service points) ----------
create table if not exists offices (
  id                text primary key,
  agency_id         text not null references agencies(id),
  name              text not null,
  division          text,              -- e.g. บก.น.2 for police
  district          text,              -- Bangkok district (เขต) where the office sits
  address           text,
  phone             text,
  hours_text        text,
  place_query       text not null,     -- query string for Google Places geocoding
  place_id          text,              -- Google place ID (store this; refresh location from it)
  location          geography(Point, 4326),  -- filled by scripts/geocode.mjs
  list_verified     boolean not null default false,
  contact_verified  boolean not null default false,
  source_url        text,
  notes             text
);
create index if not exists offices_agency_idx on offices(agency_id);
create index if not exists offices_location_idx on offices using gist(location);

-- ---------- Jurisdictions (police station areas, district boundaries) ----------
-- Empty in the seed: no public polygon dataset was found for police station areas.
-- Load pilot polygons (GeoJSON) here for the demo.
create table if not exists jurisdictions (
  id          bigint generated always as identity primary key,
  office_id   text not null references offices(id),
  kind        text not null check (kind in ('police_area','district_area')),
  area        geography(MultiPolygon, 4326) not null,
  source      text,
  valid_from  date
);
create index if not exists jurisdictions_area_idx on jurisdictions using gist(area);

-- ---------- Services ----------
create table if not exists services (
  id                    text primary key,
  name                  text not null,
  agency_id             text not null references agencies(id),
  alt_agency_ids        text[] not null default '{}',
  keywords              text[] not null default '{}',
  example_utterances    text[] not null default '{}',
  office_rule           text not null check (office_rule in ('jurisdiction_of_incident','any_office','district_of_destination','online_first')),
  office_rule_note      text,
  online                jsonb not null,     -- {available, note, url}
  booking               jsonb,              -- {name, note}
  open_hours            text,
  fee_thb               jsonb,              -- number or {car, motorcycle}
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

-- ---------- Lookups ----------
-- Police station for an incident point: polygon first, nearest station as fallback.
create or replace function find_police_station(p_lat double precision, p_lng double precision)
returns table (office_id text, name text, phone text, method text, distance_m double precision)
language sql stable as $$
  with pt as (select st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography g)
  (
    select o.id, o.name, o.phone, 'polygon'::text, st_distance(o.location, pt.g)
    from jurisdictions j join offices o on o.id = j.office_id, pt
    where j.kind = 'police_area' and st_covers(j.area, pt.g)
    limit 1
  )
  union all
  (
    select o.id, o.name, o.phone, 'nearest_unconfirmed'::text, st_distance(o.location, pt.g)
    from offices o, pt
    where o.agency_id = 'police_metro' and o.location is not null
      and not exists (
        select 1 from jurisdictions j where j.kind = 'police_area' and st_covers(j.area, pt.g))
    order by o.location <-> pt.g
    limit 1
  );
$$;

-- Nearest offices that can handle a service (for any_office services).
create or replace function nearest_offices(p_service_id text, p_lat double precision, p_lng double precision, p_limit int default 3)
returns table (office_id text, name text, district text, hours_text text, phone text, distance_m double precision)
language sql stable as $$
  select o.id, o.name, o.district, o.hours_text, o.phone,
         st_distance(o.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography)
  from services s
  join offices o on o.agency_id = s.agency_id or o.agency_id = any(s.alt_agency_ids)
  where s.id = p_service_id and o.location is not null
  order by o.location <-> st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  limit greatest(1, least(p_limit, 10));
$$;

-- ---------- Row Level Security (OWASP A01) ----------
-- Catalog is public read-only; writes only via service role / migrations.
alter table agencies      enable row level security;
alter table offices       enable row level security;
alter table jurisdictions enable row level security;
alter table services      enable row level security;
alter table service_links enable row level security;
alter table hotlines      enable row level security;

do $$
declare t text;
begin
  foreach t in array array['agencies','offices','jurisdictions','services','service_links','hotlines'] loop
    execute format('drop policy if exists %I on %I', t || '_public_read', t);
    execute format('create policy %I on %I for select using (true)', t || '_public_read', t);
  end loop;
end $$;
