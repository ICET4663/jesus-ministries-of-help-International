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

-- "Our Activities" from the church's printed materials. The one-line
-- summaries are drafts; staff can edit them under Admin -> Ministries.
-- Keep in step with SAMPLE_MINISTRIES in src/lib/defaults.ts.
insert into public.ministries (slug, name, summary, sort_order, confirmed, published) values
  ('conventions', 'Conventions', 'Annual conventions and special meetings where we gather to seek God, hear His Word and experience His power.', 1, true, true),
  ('chapters-prayer-help', 'Chapters & Prayer Help', 'Local Help groups that meet to pray, fellowship and encourage one another through the ups and downs of life.', 2, true, true),
  ('publications', 'Publications', 'Literature that carries the Word of God and the message of the ministry to people near and far.', 3, true, true),
  ('television-help', 'Television Help', 'Reaching homes with the Gospel of Jesus Christ through television.', 4, true, true),
  ('radio-help', 'Radio Help', 'Taking the Word of God to listeners everywhere through radio broadcasts.', 5, true, true),
  ('stewardship-help', 'Stewardship Help', 'Supporting the work of the ministry through faithful giving and service.', 6, true, true),
  ('outreach-help', 'Outreach Help', 'Taking the love of God into communities to win the lost to Jesus.', 7, true, true),
  ('counselling-help', 'Counselling Help', 'Biblical counsel and support for individuals, families and marriages.', 8, true, true),
  ('healing-help', 'Healing Help', 'Prayer and ministry for the sick, believing God for healed bodies.', 9, true, true),
  ('miracle-help', 'Miracle Help', 'Believing God together for His miraculous intervention in every area of life.', 10, true, true)
on conflict (slug) do nothing;

-- Hide the placeholder ministry areas an earlier version of this file added,
-- but only those nobody has filled in or confirmed in the dashboard.
update public.ministries set published = false
where slug in ('prayer', 'evangelism-outreach', 'worship-praise', 'youth',
               'children', 'discipleship', 'welfare')
  and confirmed = false and summary is null and description is null;
