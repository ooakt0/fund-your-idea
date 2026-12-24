# Fund Your Idea

Creators post ideas, and investors browse them, save them and write to the creator.
The site makes introductions only: it doesn't take payments or handle investments.

## Run it

```
npm install
npm run dev
```

`npm test`, `npm run typecheck`, `npm run lint` and `npm run build` check the code.
Local development shows the demo unless you copy `.env.production` to `.env.local`.
That connects it to the live database.

## Approve ideas

New and edited ideas stay hidden until someone approves them.
In Supabase, open the project, then Table Editor, then `ideas`.
Change `status` from `pending` to `approved` (or `rejected`).

## Before inviting people

1. In Supabase, under Authentication > URL Configuration, set the Site URL to the site's address
   and add `https://<address>/dashboard` and `https://<address>/reset-password` to the redirect URLs.
2. Under Authentication, set up custom SMTP with an email service. Supabase's built-in email is only
   for testing, so other people won't reliably get their sign-up and password emails without this.
3. Set the minimum password length to 8 there too, to match the form.
4. Publish terms and a privacy policy.

## Settings

`VITE_REAL_ACCOUNTS=false` switches back to the demo with sample people and no sign-up.

## Database

`supabase/setup.sql` sets up everything in an empty Supabase project: tables, access rules and sample ideas.
Run it once, then put the project's URL and publishable key in `.env.production`.

`supabase/ooaktech-apps/` keeps the SQL for the earlier project, which is shared with Yaksha Royale.
