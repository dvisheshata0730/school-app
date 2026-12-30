# School Management App

A web app for admins and teachers to manage students, attendance and fees. It can be added to a phone's home screen without an app store.

## Features
- Public home page with school details and photos
- Admin and teacher logins
- Student records
- Daily attendance and a monthly attendance view
- Monthly fees, payments and pending amounts (admin only)
- Teacher accounts and class assignment
- CSV backups

## Built with
JavaScript, Vite, Supabase (database and logins) and Cloudflare (hosting).

## Setup
1. Install Node.js 22, then run `npm install`.
2. Create a Supabase project. In the SQL Editor, run the files in `supabase/` in number order.
3. Copy `.env.example` to `.env.local` and add the project URL and publishable key.
4. In Supabase, create an Edge Function named `add-teacher` using the code in `supabase/functions/add-teacher/index.ts`, and turn off "Verify JWT" (the function checks the login itself).
5. To let people create accounts from the home page, allow sign-ups and turn off "Confirm email". New accounts see no records until an admin approves them.
6. Make the first admin in the SQL Editor:

       update profiles set role='admin' where full_name='admin@example.com';

7. Run `npm run dev`.

## Deploy
Run `npm run build`, then upload the `dist` folder to Cloudflare.

## Project structure
    public/        icon, app settings and school photos
    supabase/      database scripts
    src/school.js  school name, details and photo list
    src/features/  one file per screen
    src/lib/       shared helpers

## Security
Never commit `.env.local`, the Supabase secret key or exported student data.
