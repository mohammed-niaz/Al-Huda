# Mešita Al-huda — Salah Times

The app for the jama'ah at Mešita Al-huda, Košice: adhan and iqamah times, a live iqamah countdown,
an open/closed indicator the imam controls from his phone, a reminder of the day, and notifications
with sound that arrive even when the app is closed.

Live at **https://mesita-alhuda.pages.dev** · Imam page: **https://mesita-alhuda.pages.dev/admin.html**

## Who does what

| Person | Uses | Does |
|---|---|---|
| Brothers | the app | Add it to the Home Screen, tap the bell, turn on alerts |
| Imam | `/admin.html` | Everything below, plus **People**: approves helpers, removes them, resets passwords, allows new devices |
| Helpers (approved by the imam) | `/admin.html` | Open / close the masjid, set the reminder of the day, post an announcement. Everyone can be notified. |
| Developer | GitHub | `config.js` (iqamah, Jumu'ah, opening hours); creates the imam's account once, and resets it if he is locked out |

## What's in the repository

```
index.html                The app
admin.html                Imam controls (username + password; helpers sign up with an invite code)
config.js                 ← iqamah, Jumu'ah, opening hours: the file you normally edit
data/times.json           Adhan timetable from IslamicFinder (updated automatically)
data/verses.js            Verses for the automatic reminder of the day
sw.js                     Receives notifications while the app is closed; offline support
lib/schedule.js           Prayer and opening-hours logic shared by the imam page and the worker
lib/webpush.js            Encrypts and signs notifications (standard Web Push, works on iPhone)
lib/password.js           Password hashing for the accounts
functions/api/[[path]].js The site's API on Cloudflare Pages (/api/...)
server/worker.js          Background worker: adhan notifications every minute, sends in batches
server/schema.sql         Database tables
scripts/update-times.mjs  Copies the month from IslamicFinder
scripts/setup-server.mjs  Sets up everything on Cloudflare (run by the "Set up server" job)
.github/workflows/        update-times.yml (1st and 15th of each month), server.yml (setup)
wrangler.toml             Created by the setup job: connects the site to the database. Don't edit.
```

## How it fits together

```
 Imam's phone ──► /admin.html ──► /api (Pages) ──► database (D1)
                                      │                 ▲
                                      ▼                 │ every minute: is an adhan due?
 Brothers' phones ◄── Google / Apple push ◄── worker ◄──┘  + anything the imam queued
```

- **Masjid open/closed**: the timetable in `config.js` decides, unless the imam changes it. His change
  lasts until the time he picks (1 hour, 2 hours, a set time) or until the timetable next opens or closes.
- **Reminder of the day**: a different verse each day automatically, or one the imam picks or writes
  (with optional Arabic and a source). It shows until midnight, or until he changes it.
- **Notifications**: each phone chooses *Adhan + 10-minute reminder* and/or *Masjid open/closed,
  reminder of the day and news*.

## One-time server setup (about 15 minutes, no command line)

**1. Cloudflare API token** (lets GitHub set things up for you)
1. dash.cloudflare.com → your profile icon (top right) → **My Profile → API Tokens → Create Token**.
2. **Create Custom Token**. Name it `masjid setup`. Add these permissions (all *Account*):
   - Workers Scripts — Edit
   - D1 — Edit
   - Queues — Edit
   - Account Settings — Read
3. Account Resources: *Include* your account. **Continue to summary → Create Token**. Copy it.
4. Your **Account ID**: on the dashboard home page or Workers & Pages, in the right-hand column
   (also the long code in the address bar after `dash.cloudflare.com/`).

**2. GitHub secrets** — repository **Settings → Secrets and variables → Actions → New repository secret**:

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | the token from step 1 |
| `CLOUDFLARE_ACCOUNT_ID` | the account ID |
| `IMAM_ACCOUNT` | `{"name":"Imam Yusuf","username":"imam","password":"a-temporary-password"}` — the password is temporary: he chooses his own at first sign-in |

**3. Run it** — **Actions → Set up server → Run workflow**. It takes about a minute and:
creates the database and queue, makes the notification keys, creates the imam's account,
deploys the background worker (no public address), and commits `wrangler.toml` so Pages connects
the site to the database. Pages then redeploys by itself (about a minute).

**4. Check** — open `/admin.html`, sign in as the imam and choose a new password, tap *Open the masjid* with
*Send a notification* ticked, and see it arrive on a phone that has alerts on.

The job is safe to run again at any time; it never deletes data and never changes the
notification keys once made (changing them would turn everyone's alerts off).

## Accounts: owner, admins and helpers

```
Developer ──(IMAM_ACCOUNT secret + Set up server)──► the imam's account (the owner)
Imam: signs in → chooses his own password → People → shares the invite code in person
Someone new: /admin.html → Request access (invite code, name, username, password) → waits
Imam or an admin: 🔔 "New request for access" → People → Approve as helper / (imam only) as admin
Everyone: signs in with their own username and password → open/close, reminder, announcements
```

| Role | Masjid controls | People |
|---|---|---|
| **Owner** (the imam, one) | yes | everything: approve as helper or admin, **Make admin / Make helper**, remove anyone, reset passwords, devices allowed, new invite code |
| **Admin** | yes | helpers only: approve requests (always as helper), turn them down, remove helpers, reset their passwords, allow or remove their devices; sees the invite code |
| **Helper** | yes | no |

Nobody shares the imam's password: each admin has their own account. An admin can't touch the imam
or other admins, and can't change roles, device limits or the invite code. Accounts made before roles
existed become helpers automatically the first time the new server code runs.

- **Devices.** Each account works on a limited number of devices at once — a new setup gives a helper
  1 and the imam 3. Signing in on one more than that is blocked, and the imam gets a notification; in
  **People** he can **Allow this device** (the oldest one is signed out to make room) or ignore it. A
  "device" is one browser on one phone. Clearing the browser's data or reinstalling the Home Screen app
  counts as a new device, so it needs his OK again. The **Devices allowed** +/− next to each person in
  **People** changes that limit at any time, including his own; lowering it below the number already
  in use signs the oldest ones out straight away.
- **People** shows everyone with access, their device(s) and when they were last active, with
  **Remove access**, **Reset password** (shows a temporary password to give in person) and **Remove**
  for a device. Removing signs the person out at once.
- **Invite code.** Shown in People; **Make a new code** stops the old one working.
- **Alerts on this phone** (in People) sends a notification for new requests, blocked devices,
  and accounts locked after 10 wrong passwords (locked for an hour). Anything about a helper or a new
  request goes to the imam and the admins; anything about the imam's or an admin's own account goes
  to the imam only.
- **Imam locked out** (forgot his password, or lost both devices): put a new temporary password in the
  `IMAM_ACCOUNT` secret, then **Actions → Set up server → Run workflow** with *Reset the imam's
  password* ticked. His devices are cleared; he signs in again and chooses a new password.
- Passwords are stored as salted PBKDF2 hashes; sign-ins last 30 days on a device while it is used.
- The old `ADMIN_CODES` access codes work only until the imam's account is created, then stop.

## Notifications and sound

- Notifications are sent by the server, so they arrive **with the phone's notification sound even
  when the app is closed**, like WhatsApp messages. The adhan notification also vibrates longer and
  stays on screen until it is seen.
- **iPhone**: iOS 16.4 or newer, and the app must be opened from its Home Screen icon (Share → Add to
  Home Screen). Silent mode and Focus mute it, as with any app.
- **Android**: works from Chrome; installing the app (Chrome menu → *Install app*) is recommended.
- A **full adhan recording** as the notification sound is not possible for a web app: phones only let
  web notifications use the standard notification sound. That needs a native app (a later phase).
  While the app is open, it still plays its own chime.

## Opening hours, iqamah and Jumu'ah (config.js)

```js
iqamah: { fajr: { after: 2 }, dhuhr: { time: "12:20" }, ... },
jumuah: { enabled: true, khutbah: "12:30", iqamah: "12:45" },
openStatus: {
  mode: "auto",            // "open" / "closed" force it, e.g. Ramadan or renovation
  opensAt: "",             // empty = open opensBeforeDhuhr minutes before the Dhuhr adhan; or a fixed time like "12:00"
  opensBeforeDhuhr: 30,    // minutes before the Dhuhr adhan (Fridays: before the Jumu'ah khutbah)
  closesAfterIsha: 10,     // minutes after Isha iqamah
  extraHours: [ { days: [6, 0], from: "10:00", to: "12:00", label: "Weekend class" } ]
}
```

Save on GitHub (pencil → Commit). The site and the notification worker both read the live
`config.js`, so nothing else is needed.

## Prayers at the Masjid

In `/admin.html` → **Prayers at the Masjid** the imam ticks which prayers are held at the masjid and can set a
fixed iqamah for each (empty = the rule in `config.js`). Only ticked prayers appear in the app's "At the Masjid"
tab, get an iqamah countdown, and say "Come to the masjid" in notifications. With none ticked the tab says
"No prayers performed today at the Masjid". The choice stays until he changes it. Jumu'ah is always shown on Fridays.

## Announcements

In `/admin.html` the imam writes the announcement in English, Slovak and Arabic (any can be left empty).
The app shows it as a two-line banner that cycles through the languages; tapping opens all three in full.
On the Imam's phone, `/admin.html` can be installed as its own app ("Imam").

## Hosting (Cloudflare Pages)

- Pages is connected to this repository and republishes on every commit to `main`.
- The repository can stay **private**.
- Free plan limits are far above what a masjid needs (100,000 API requests a day, 10,000 queue
  operations a day; about 3 queue operations per 15 phones per notification).

### Monthly timetable

`.github/workflows/update-times.yml` runs on the 1st and 15th, copies the month from IslamicFinder
into `data/times.json` and commits it. If it ever fails, GitHub emails you and the app falls back
to calculated times (accurate to about a minute). To run it by hand: **Actions → Update prayer times**.

## Sharing it with the brothers

- Put a QR code of the link at the masjid entrance.
- Open the link → **Add to Home Screen** → open it from the icon → tap the bell → **Turn on alerts**.
- For a TV in the masjid: open the link and tap the full-screen button (keeps the screen awake).

## Testing

- Add `?t=2026-10-29T13:55` to the app link to see it at that moment.
- Local run: `npm install --prefix server`, create `server/wrangler.toml` from the template in
  `scripts/setup-server.mjs` with `DEV = "1"`, then `npx wrangler pages dev .` and `npx wrangler dev`
  in `server/`. `GET /dev/cron?t=2026-10-29T12:53:00Z` on the worker runs the every-minute job for any time.

## Credits

Prayer times: IslamicFinder (islamicfinder.org). Calculation: adhan-js (MIT).
Qur'an text: quranenc.com; English translation: Saheeh International via tanzil.net.
