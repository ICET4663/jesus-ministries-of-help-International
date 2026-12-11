// Runs the real migration + seed in PGlite with minimal Supabase auth/storage
// stand-ins, then checks Row Level Security as each kind of user.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const migrationPath = new URL("migrations/0001_init.sql", root);
const seedPath = new URL("seed.sql", root);
const db = new PGlite();

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant select, insert, update, delete on storage.objects to anon, authenticated;
`);

await db.exec(readFileSync(migrationPath, "utf8"));
await db.exec(readFileSync(seedPath, "utf8"));
await db.exec(readFileSync(seedPath, "utf8")); // seed must be re-runnable

const ids = {
  editor: "11111111-1111-1111-1111-111111111111",
  admin: "22222222-2222-2222-2222-222222222222",
  superAdmin: "33333333-3333-3333-3333-333333333333",
  noRole: "44444444-4444-4444-4444-444444444444",
};
for (const [k, id] of Object.entries(ids)) {
  await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`, [id, `${k}@test.local`, { full_name: k }]);
}
await db.exec(`
  update public.profiles set role = 'editor' where id = '${ids.editor}';
  update public.profiles set role = 'admin' where id = '${ids.admin}';
  update public.profiles set role = 'super_admin' where id = '${ids.superAdmin}';
`);

let pass = 0, fail = 0;
async function as(who, sql, params = []) {
  await db.exec("reset role");
  if (who === "anon") {
    await db.exec(`select set_config('request.jwt.claim.sub', '', false); set role anon;`);
  } else {
    await db.exec(`select set_config('request.jwt.claim.sub', '${ids[who]}', false); set role authenticated;`);
  }
  try {
    const r = await db.query(sql, params);
    return { ok: true, rows: r.rows, affected: r.affectedRows };
  } catch (e) {
    return { ok: false, error: e.message };
  } finally {
    await db.exec("reset role");
  }
}
function check(name, cond, detail) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, detail ? JSON.stringify(detail) : ""); }
}

console.log("Seed data");
const ev = await db.query("select slug, start_date::text, end_date::text from events");
check("convention seeded once", ev.rows.length === 1 && ev.rows[0].end_date === "2026-09-27", ev.rows);
check("7 unconfirmed ministries", (await db.query("select count(*)::int n from ministries where not confirmed")).rows[0].n === 7);
check("settings row has phones", (await db.query("select phone_numbers from site_settings")).rows[0].phone_numbers.length === 2);
check("profiles created by trigger", (await db.query("select count(*)::int n from profiles")).rows[0].n === 4);
check("new users get no role", (await db.query(`select role from profiles where id='${ids.noRole}'`)).rows[0].role === null);

console.log("Visitor (anon)");
let r = await as("anon", "select title from events");
check("reads published events", r.ok && r.rows.length === 1, r);
r = await as("anon", "insert into prayer_requests (message) values ('Please pray for my family')");
check("can send prayer request", r.ok, r);
r = await as("anon", "select * from prayer_requests");
check("cannot read prayer requests", !r.ok || r.rows.length === 0, r);
r = await as("anon", "insert into prayer_requests (message, status) values ('sneaky one', 'answered')");
check("cannot set prayer status", !r.ok, r);
r = await as("anon", "insert into testimonies (title, body) values ('Healed', 'God healed me completely last month, glory!')");
check("can submit testimony", r.ok, r);
r = await as("anon", "insert into testimonies (title, body, status) values ('Fake', 'Trying to self-approve my testimony here')");
check("cannot self-approve testimony", !r.ok, r);
r = await as("anon", "select * from testimonies");
check("pending testimonies hidden", r.ok && r.rows.length === 0, r);
r = await as("anon", "insert into testimonies (title, body) values ('x', 'short')");
check("testimony length rules enforced", !r.ok, r);
const conv = (await db.query("select id from events")).rows[0].id;
r = await as("anon", "insert into event_registrations (event_id, full_name, phone) values ($1, 'Ada', '080')", [conv]);
check("cannot register for past/closed event", !r.ok, r);
r = await as("anon", "insert into contact_messages (name, email, message) values ('Ada', 'a@b.c', 'Hello there church')");
check("can send contact message", r.ok, r);
r = await as("anon", "select * from contact_messages");
check("cannot read messages", !r.ok || r.rows.length === 0, r);
r = await as("anon", "insert into newsletter_subscribers (email) values ('Ada@Example.com')");
check("can subscribe", r.ok, r);
r = await as("anon", "insert into newsletter_subscribers (email) values ('ada@example.com')");
check("duplicate email rejected (case-insensitive)", !r.ok && /duplicate|unique/i.test(r.error), r);
r = await as("anon", "update site_settings set church_name = 'Hacked'");
check("cannot edit settings", !r.ok || r.affected === 0, r);
r = await as("anon", "insert into events (slug, title, start_date) values ('x', 'x', '2030-01-01')");
check("cannot create events", !r.ok, r);
r = await as("anon", "insert into storage.objects (bucket_id, name) values ('submissions', 'testimonies/a.jpg')");
check("can upload testimony photo", r.ok, r);
r = await as("anon", "insert into storage.objects (bucket_id, name) values ('submissions', 'other/a.jpg')");
check("cannot upload outside testimonies/", !r.ok, r);
r = await as("anon", "insert into storage.objects (bucket_id, name) values ('media', 'gallery/a.jpg')");
check("cannot upload to public media", !r.ok, r);
r = await as("anon", "select * from storage.objects where bucket_id = 'submissions'");
check("cannot list private submissions", r.ok && r.rows.length === 0, r);

console.log("Signed-in user with no role");
r = await as("noRole", "insert into events (slug, title, start_date) values ('nr', 'x', '2030-01-01')");
check("cannot create events", !r.ok, r);
r = await as("noRole", `update profiles set role = 'super_admin' where id = '${ids.noRole}'`);
const nr = (await db.query(`select role from profiles where id='${ids.noRole}'`)).rows[0].role;
check("cannot grant self a role", nr === null, { r, nr });

console.log("Editor");
r = await as("editor", "insert into events (slug, title, start_date, end_date, registration_enabled) values ('revival-2027', 'Revival 2027', '2027-03-01', '2027-03-03', true) returning id");
check("can create event", r.ok, r);
r = await as("editor", "insert into sermons (slug, title, topics) values ('faith-1', 'Faith', '{Faith}')");
check("can publish sermon", r.ok, r);
r = await as("editor", "select * from prayer_requests");
check("cannot read prayer requests", !r.ok || r.rows.length === 0, r);
r = await as("editor", "update site_settings set church_name = 'X'");
check("cannot edit settings", !r.ok || r.affected === 0, r);
r = await as("editor", "select title, status from testimonies");
check("sees pending testimonies to review", r.ok && r.rows.length === 1, r);
r = await as("editor", "update testimonies set status = 'approved'");
check("can approve testimony", r.ok && r.affected === 1, r);
r = await as("anon", "select title from testimonies");
check("approved testimony now public", r.ok && r.rows.length === 1, r);
r = await as("editor", `update profiles set role = 'super_admin' where id = '${ids.editor}'`);
const er = (await db.query(`select role from profiles where id='${ids.editor}'`)).rows[0].role;
check("cannot promote self", er === "editor", { r, er });
r = await as("editor", `update profiles set full_name = 'Deacon Ade' where id = '${ids.editor}'`);
check("can change own name", r.ok && r.affected === 1, r);
r = await as("editor", "insert into storage.objects (bucket_id, name) values ('media', 'gallery/b.jpg')");
check("can upload to media", r.ok, r);
r = await as("editor", "select * from storage.objects where bucket_id = 'submissions'");
check("can view testimony photos", r.ok && r.rows.length === 1, r);

const revival = (await db.query("select id from events where slug = 'revival-2027'")).rows[0].id;
r = await as("anon", "insert into event_registrations (event_id, full_name, phone, attendees) values ($1, 'Ada', '080', 3)", [revival]);
check("visitor can RSVP to open upcoming event", r.ok, r);
r = await as("anon", "insert into event_registrations (event_id, full_name, phone, attendees) values ($1, 'Big', '080', 500)", [revival]);
check("attendee limit enforced", !r.ok, r);
r = await as("anon", "select * from event_registrations");
check("visitor cannot read RSVPs", !r.ok || r.rows.length === 0, r);
r = await as("editor", "select * from event_registrations");
check("editor sees RSVPs", r.ok && r.rows.length === 1, r);

console.log("Admin");
r = await as("admin", "select message from prayer_requests");
check("reads prayer requests", r.ok && r.rows.length === 1, r);
r = await as("admin", "update prayer_requests set status = 'praying', notes = 'Called her'");
check("updates prayer request", r.ok && r.affected === 1, r);
r = await as("admin", "update site_settings set email = 'office@example.org' where id = 1");
check("edits settings", r.ok && r.affected === 1, r);
r = await as("admin", "select * from newsletter_subscribers");
check("reads subscribers", r.ok && r.rows.length === 1, r);
r = await as("admin", `update profiles set role = 'admin' where id = '${ids.noRole}'`);
const ar = (await db.query(`select role from profiles where id='${ids.noRole}'`)).rows[0].role;
check("cannot grant roles to others", ar === null, { r, ar });

console.log("Super admin");
r = await as("superAdmin", "select id from profiles");
check("sees all staff", r.ok && r.rows.length === 4, r);
r = await as("superAdmin", `update profiles set role = 'editor' where id = '${ids.noRole}'`);
check("grants roles", r.ok && r.affected === 1, r);

console.log("Announcements time window");
await db.exec(`insert into announcements (title, starts_at) values ('Future', now() + interval '1 day');
               insert into announcements (title, ends_at) values ('Expired', now() - interval '1 day');
               insert into announcements (title) values ('Live');`);
r = await as("anon", "select title from announcements");
check("only current announcement shown", r.ok && r.rows.length === 1 && r.rows[0].title === "Live", r);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
