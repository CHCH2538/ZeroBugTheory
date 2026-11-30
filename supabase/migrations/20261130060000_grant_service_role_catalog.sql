-- This project does not auto-grant table privileges; the server-only service_role needs them to load and read the catalog.
grant select, insert, update, delete on public.agencies, public.hotlines, public.services, public.service_links, public.offices to service_role;
