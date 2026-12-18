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
   deployment changes it, and then `APPS_SCRIPT_URL` and
   `EMAIL_SIGNUP_ENDPOINT` both need updating.
   Settings: *Execute as: Me*, *Who has access: Anyone*.
4. If Google asks to re-authorize, run any function once from the editor and
   accept.

## Website environment variables

| Variable | Value |
| --- | --- |
| `APPS_SCRIPT_URL` | The script deployment's `/exec` URL |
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
  registration; change it to hand a registration to someone else. Don't edit
  **Registration ID**.
- **delegates**: the current list, one row per delegate, linked to its school
  by **Registration ID**. **Delegate ID** is the school's code plus a
  two-digit number, like `A3EB6-07`. Numbers count up from 00 and aren't
  reused when a delegate is removed, so each one means one student in the log.
  Only once a school has used all 100 do new delegates get a removed
  delegate's number. Rows made before this change keep IDs like
  `A3EB6-K9P2Q`. Fill in **Committee** and
  **Position** when you assign them; advisors see both on their registration
  page, and their edits never overwrite them. Don't edit **Delegate ID** or
  **Registration ID**.
- **delegate log**: every change, newest at the bottom. Each row is an
  **ADD**, **MODIFY** or **REMOVE** with the delegate's details after the
  change (for REMOVE, their last details), their Committee and Position at the
  time, which fields changed, and who made it. The script only ever adds rows
  here, so it's the full history. Don't edit it.

You can add a delegate by hand on the **delegates** tab, even by copying a row.
Leave **Delegate ID** blank or copied; the script gives the row its own ID the
next time that advisor opens the registration page, and logs it as an ADD by
"sheet edit". If you change a delegate's details while an advisor has the
editor open, their save is refused and they're asked to reload, so neither
change is lost.

Advisors can add, remove and edit delegates on the registration page. To stop
that, set `changesCloseAt` in `src/config/registration.ts`; after that date
they see their delegates but have to email you to change anything.
