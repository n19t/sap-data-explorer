---
name: sap-data-explorer
description: Use this skill for any task in the sap-data-explorer project — adding pages, components, database changes, or seed data. Contains tech stack, database schema, RLS policies, design conventions, and roadmap phases.
---

# SAP Data Explorer — Project Conventions

## Stack
- Next.js 16 (App Router, TypeScript, src/ directory)
- Supabase (Postgres + Auth, @supabase/ssr)
- Tailwind CSS v4 + shadcn/ui (base-nova preset, Base UI primitives, baseColor: neutral)
- next-themes for dark mode
- Fonts: Geist (UI text, --font-sans), JetBrains Mono (table/field names, --font-mono via Tailwind `font-mono`)

## Folder structure
- src/app/ — pages + routes (frontend + server components)
- src/components/ — shared components (navbar, module-badge, theme-provider/toggle)
- src/components/ui/ — shadcn/ui components
- src/lib/supabase/{client,server,admin,middleware}.ts — Supabase connection layer
- supabase/migrations/ — database schema (SQL)
- scripts/seed.ts — seed data script (run with `npm run seed`)
- src/types/database.ts — TypeScript types ของ schema
- src/proxy.ts — auth/session middleware (Next.js 16 renamed `middleware.ts` → `proxy.ts`, export function name is `proxy`)

## Notes on shadcn/ui (v4 / Base UI)
- Button doesn't support `asChild` — use `render={<Link href="...">...</Link>}` instead (Base UI pattern)
- Components live under `src/components/ui/`, aliases configured in components.json

## UI conventions
- ชื่อ table/field ของ SAP แสดงด้วย font-mono เสมอ
- Module badge color: SD = blue, MM = green, FI = amber
- รองรับ dark mode ทุกหน้า, layout responsive
- ใช้ shadcn/ui components เป็นหลัก ไม่เขียน custom UI ซ้ำถ้ามี component สำเร็จรูป

## Database schema (Supabase)
- sap_tables: id, table_name (unique), description, module, created_at
- sap_fields: id, table_id (FK), field_name, data_element, domain, data_type, length, description
- table_relationships: id, source_table_id (FK), target_table_id (FK), source_field, target_field, description
- user_notes: id, user_id (FK), table_id (FK nullable), field_id (FK nullable), note_text, created_at, updated_at
- bookmarks: id, user_id (FK), table_id (FK), created_at, unique(user_id, table_id)

## RLS policies
- sap_tables, sap_fields, table_relationships: public read, write เฉพาะ service role
- user_notes, bookmarks: เฉพาะ owner (auth.uid() = user_id)

## Roadmap
- Phase 1 (done): core search, table detail, auth, notes, bookmarks
- Phase 2 (current): /admin/upload — CSV import (sap_tables/sap_fields) + add/edit form via Dialog, จำกัดด้วย ADMIN_EMAIL env var
- Phase 3: team plan, public submission + review, premium content

## Admin upload (/admin/upload)
- Access: only `user.email === process.env.ADMIN_EMAIL` (checked via `src/lib/admin.ts#getAdminUser`), others redirected to `/`
- CSV import via `papaparse`, inserts/updates through `createAdminClient()` (service role, bypasses RLS)
  - Tables CSV columns: table_name, description, module — upserted on table_name (unique)
  - Fields CSV columns: table_name, field_name, data_element, domain, data_type, length, description — replaces all fields for each table_name found in the file
- Add/edit single records via shadcn Dialog forms (`table-form-dialog.tsx`, `field-form-dialog.tsx`) calling server actions (`upsertTable`, `upsertField`)
- Navbar shows an "Admin" link only for the admin user

## Env vars
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
ADMIN_EMAIL — email of the user allowed to access /admin/upload
