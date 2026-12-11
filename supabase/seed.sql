-- =====================================================================
-- Starter content. Only facts supplied in the project brief are used.
-- Everything else is left empty for the church to fill in from the
-- admin dashboard (Settings, Ministries, Leadership, etc.).
-- Safe to run more than once.
-- =====================================================================

insert into public.site_settings (id, address, phone_numbers, whatsapp_number, map_query)
values (
  1,
  E'81, Irowo Street, 6 Ogbese Ijapo,\nAkure, Ondo State, Nigeria.',
  array['08060860446', '07065368975'],
  '2348060860446',
  '81 Irowo Street, Ijapo, Akure, Ondo State, Nigeria'
)
-- The migration creates an empty row 1; fill in only fields that are still
-- blank, so re-running this never overwrites edits made in the dashboard.
on conflict (id) do update set
  address = coalesce(public.site_settings.address, excluded.address),
  phone_numbers = case when cardinality(public.site_settings.phone_numbers) = 0
                       then excluded.phone_numbers else public.site_settings.phone_numbers end,
  whatsapp_number = coalesce(public.site_settings.whatsapp_number, excluded.whatsapp_number),
  map_query = coalesce(public.site_settings.map_query, excluded.map_query);

-- 2026 Convention (past event, kept as an archive example)
insert into public.events
  (slug, title, category, theme, scripture, summary, description, venue,
   start_date, end_date, ministering, registration_enabled, featured, published)
values (
  'convention-2026-faithful-god',
  '2026 Convention: Faithful God',
  'convention',
  'FAITHFUL GOD',
  'Deuteronomy 7:9',
  'Keeping His Covenant and Mercy.',
  E'Theme: FAITHFUL GOD\nScripture: Deuteronomy 7:9\nKeeping His Covenant and Mercy.\n\nMinistering: Holy Spirit through His Ministers.',
  'Church Auditorium, 81 Irowo Street, 6 Ogbese Ijapo, Akure, Ondo State, Nigeria',
  '2026-09-21',
  '2026-09-27',
  'Holy Spirit through His Ministers',
  false,
  true,
  true
)
on conflict (slug) do nothing;

-- Proposed ministry areas from the brief. They are marked unconfirmed, so
-- the website shows "details coming soon" until the church confirms them.
insert into public.ministries (slug, name, sort_order, confirmed, published) values
  ('prayer', 'Prayer Ministry', 1, false, true),
  ('evangelism-outreach', 'Evangelism and Outreach', 2, false, true),
  ('worship-praise', 'Worship and Praise', 3, false, true),
  ('youth', 'Youth Ministry', 4, false, true),
  ('children', 'Children Ministry', 5, false, true),
  ('discipleship', 'Discipleship and Bible Teaching', 6, false, true),
  ('welfare', 'Welfare and Community Support', 7, false, true)
on conflict (slug) do nothing;
