# Build, test and host the school app

## 1. Install tools (macOS 12.7)
1. Node.js: from nodejs.org, download the **version 22** macOS installer (.pkg). Newer Node needs a newer macOS.
2. VS Code: from code.visualstudio.com. If it will not open, download an older release.
3. Unzip `school-app.zip` into your home folder. In VS Code: File > Open Folder > school-app. Then Terminal > New Terminal.
4. Run `node -v` (should show v22), then `npm install`.

## 2. Folder structure
    school-app/
      index.html, package.json, .env.example
      public/        app name and icon for the phone
      supabase/      database scripts (001_schema.sql)
      src/main.js    login and menu
      src/lib/       database connection, shared helpers
      src/features/  one file per feature

## 3. Set up the database
1. At supabase.com create a project. Region: **Mumbai**.
2. SQL Editor: paste all of `supabase/001_schema.sql`, Run (once).
3. Authentication settings: turn **off** "Allow new users to sign up".
4. Authentication > Users > Add user (tick auto confirm). Create yourself, then each teacher.
5. Make yourself admin in SQL Editor:

       update profiles set role='admin' where full_name='your@email.com';

6. In the terminal run `cp .env.example .env.local`. Open `.env.local` and paste the Project URL and **publishable** key (from the project's Connect or API Keys screen). Never put the secret key in the app.

## 4. Run and test
Run `npm run dev` and open the address it prints. Use made-up students first.

| Test | Expected |
|---|---|
| Admin adds two students in 5-A and one in 6-A | All three listed |
| Admin > assign 5-A to a teacher | Assignment listed |
| Log in as that teacher | Only 5-A visible, no Fees or Admin |
| Teacher unticks one student, saves, reopens | Same ticks shown |
| Admin records part of a fee | Pending amount drops |
| Export each backup | CSV opens in Excel |
| Log in as a teacher with no class | No student data |

Import many students: Supabase > Table Editor > students > import CSV. Columns: student_code, name, class_name, roll_no, parent_name, parent_phone, annual_fee. Leave out id.

## 5. Host on Cloudflare
1. Run `npm run build`. This creates a `dist` folder.
2. At dash.cloudflare.com: Workers & Pages > Create > Pages > upload (drag and drop). Drag in `dist`.
3. Open the `.pages.dev` address and repeat the tests on a phone.
4. Android Chrome: menu > Add to Home screen. iPhone Safari: Share > Add to Home Screen.

To update: build again and upload the new `dist` as a new deployment.

## 6. Add features later
1. Database change: add `supabase/002_name.sql` with the tables, `grant` lines and security policies, and run it. Do not rerun 001.
2. Screen: add `src/features/name.js` with `title`, `roles` and `render`.
3. Add it to `src/features/index.js`.

Parents and payment screenshots fit this pattern: a new role, a parent-student table, file storage and new policies.

## Not in this first version
Offline use, password reset screen, attendance reports, fee receipts, and a button to deactivate students (set `active` to false in Table Editor).
