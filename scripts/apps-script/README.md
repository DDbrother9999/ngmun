# Registration setup

Advisors sign in with Google on `/register`. Their Google email is how we find
their registration. `Code.gs` stores registrations in the NGMUN spreadsheet. It
doesn't send any email; confirmations are sent by hand. The script should be
owned by **ngmun@nobles.edu** so it can open the spreadsheet.

## Google sign-in

Do this once, signed in as ngmun@nobles.edu, at console.cloud.google.com.

1. Create a project (e.g. "NGMUN").
2. **Google Auth Platform → Audience**: user type **External**, then **Publish
   app**. Internal would only let nobles.edu accounts sign in, and an
   unpublished app only lets listed test users in. Only email and profile are
   requested, so Google shouldn't require a review.
3. **Clients → Create client → Web application**. Add these redirect URIs:
   - `https://<your site>/ngmun/api/auth/callback/google`
   - `http://localhost:3000/ngmun/api/auth/callback/google`
4. Put the client ID and secret in `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET` on the host.

## Deploying the script

1. Open the Apps Script project and replace `Code.gs` with this file.
2. **Project Settings → Script properties**: add `SHARED_SECRET`, a long random
   string (`openssl rand -hex 32`). The website's `APPS_SCRIPT_SECRET` must
   match it.
3. **Deploy → Manage deployments → edit (pencil) → Version: New version →
   Deploy.** Editing the existing deployment keeps the `/exec` URL. A new
   deployment changes it, and then `APPS_SCRIPT_URL` needs updating and the
   site needs rebuilding.
   Settings: *Execute as: Me*, *Who has access: Anyone*.
4. If Google asks to re-authorize, run any function once from the editor and
   accept.
5. Pick **installEditLogging** in the editor's function menu and **Run**, then
   accept the permission prompt. This makes hand edits on the sheet show up in
   the **log**. It sets up two triggers for `logSheetEdits`: on change, and
   every 10 minutes to catch anything Google didn't report or a run skipped
   because the script was busy. The
   first run also logs what was changed by hand before now, as "sheet edit
   (before logging)". Run it again whenever you paste a new `Code.gs`; it
   replaces the old triggers. Each run's **Executions** entry says what it
   logged.

## Website environment variables

| Variable | Value |
| --- | --- |
| `APPS_SCRIPT_URL` | The script deployment's `/exec` URL. Used for registration and the email signup; the signup reads it at build time, so a production build fails without it |
| `APPS_SCRIPT_SECRET` | Same as the `SHARED_SECRET` script property |
| `NEXTAUTH_URL` | `https://<your site>/ngmun/api/auth` (the path is required) |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | From the Google client above |

For local development, set only `NEXTAUTH_URL=http://localhost:3000/ngmun/api/auth`
in `.env.local`. Without Google keys you get a dev login that accepts any email,
and without the Apps Script URL registrations are kept in memory.

## When registration opens

Set `opensAt` in `src/config/registration.ts`, or set `REGISTRATION_OPENS_AT`
on the host. Dates need a time and offset, like `2027-01-20T08:00:00-05:00`;
anything else keeps registration closed and logs an error. To try the form
locally before then, put a past date in `REGISTRATION_OPENS_AT` in
`.env.development.local`, which only `npm run dev` reads. Don't put it in
`.env`, which builds use too. The **pre-registration emails** tab has everyone
who asked to hear when it opens.

## Sheet tabs

- **pre-registration emails**: one row per signup.
- **registrations**: one row per school. **Registration ID** looks like
  `NGMUNIX-A3EB6`. Staff can add or reorder columns and fill in **Notes** and
  **Paid**. **Advisor Email** decides who can sign in and see the
  registration; change it to hand a registration to someone else.
  **Delegates** is kept equal to the school's rows on the **delegates** tab.
  Don't edit **Registration ID**.
- **delegates**: the current list, one row per delegate, linked to its school
  by **Registration ID**. **Delegate ID** is the school's code plus a
  two-digit number, like `A3EB6-07`. Numbers count up from 01 and aren't
  reused when a delegate is removed, so each one means one student in the log.
  Only once a school has used all 100 do new delegates get a removed
  delegate's number. Rows made before this change keep IDs like
  `A3EB6-K9P2Q`. Fill in **Committee** and
  **Position** when you assign them; advisors see both on their registration
  page, and their edits never overwrite them. Don't edit **Delegate ID** or
  **Registration ID**.
- **log**: every change to the **registrations** and **delegates** tabs,
  newest at the bottom. **Tab** says which one, DELEGATES or REGISTRATIONS.
  Each row is an **ADD**, **MODIFY** or **REMOVE** with the row's details after
  the change (for REMOVE, its last details), which fields changed, and who made
  it. Delegate rows also keep their Committee and Position at the time. Changes
  to **Created At**, **Delegates** and columns staff added aren't logged. The
  script only ever adds rows here, so it's the full history. Don't edit it.
  This tab used to be called **delegate log**; the script finds it under
  either name.

Hand edits on the **registrations** and **delegates** tabs are logged within a
few seconds: changed cells as a MODIFY, deleted rows as a REMOVE, new rows as
an ADD. **Changed By** reads "sheet edit: " and the editor's email, or just
"sheet edit" when Google doesn't share the email. To add a delegate, add a row
with its **Registration ID**, or copy a row; leave **Delegate ID** blank or
copied and the script gives it its own. If you change a delegate's details
while an advisor has the editor open, their save is refused and they're asked
to reload, so neither change is lost. Don't rename or delete the
**registrations**, **delegates** or **log** tabs: until the script finds them
again it stops saving and logging, and each run fails with a message naming
the missing tab.

Advisors can add, remove and edit delegates on the registration page. To stop
that, set `changesCloseAt` in `src/config/registration.ts`; after that date
they see their delegates but have to email you to change anything.
