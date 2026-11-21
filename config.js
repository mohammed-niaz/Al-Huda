/* ============================================================
   MASJID SETTINGS — this is the only file you normally edit.
   Save, re-upload (or push to GitHub) and every phone picks it
   up on the next refresh.
   ============================================================ */
window.MASJID_CONFIG = {
  // ---- Identity ------------------------------------------------
  name: "Mešita Al-huda",
  tagline: "Come to prayer. Come to success.",
  address: "Mešita Al huda, Rožňavská 323/10, 040 11 Košice",   // shown in the location window and copied by "Copy address"
  mapQuery: "Mešita Al huda, Rožňavská 323/10, 040 11 Košice",   // what the "Get directions" button opens in Maps
  timezone: "Europe/Bratislava",

  // ---- Prayer times --------------------------------------------
  // 1st choice: data/times.json (copied from IslamicFinder, refreshed
  //             monthly by scripts/update-times.mjs).
  // Fallback:   calculated on the phone with the same method
  //             IslamicFinder uses for Košice, tuned to within ±1 min.
  location: { lat: 48.7164, lng: 21.2611 },
  calculation: {
    method: "MuslimWorldLeague",        // Fajr 18°, Isha 17°
    madhab: "shafi",                    // "shafi" or "hanafi" (Asr)
    adjustments: { fajr: 0, sunrise: -2, dhuhr: 1, asr: 2, maghrib: 4, isha: 2 }
  },

  // ---- Iqamah (when the jama'ah stands) ------------------------
  // For each prayer use EITHER
  //   { after: N }        → iqamah N minutes after the adhan
  //   { time: "HH:MM" }   → iqamah at a fixed clock time
  iqamah: {
    fajr:    { after: 2 },
    dhuhr:   { after: 10 },
    asr:     { after: 10 },
    maghrib: { after: 5 },
    isha:    { after: 10 }
  },

  // Friday: Dhuhr is replaced by Jumu'ah. The app picks winter or summer by itself from the
  // clocks in Slovakia: summer time starts the last Sunday of March, winter time the last Sunday of October.
  jumuah: {
    enabled: true,
    winter: { khutbah: "12:30", iqamah: "12:45" },   // khutbah start (shown + used as "adhan")
    summer: { khutbah: "13:30", iqamah: "13:45" }
  },

  // How long the "jama'ah in progress" state shows after iqamah
  jamaahMinutes: 5,

  // ---- Is the masjid open? -------------------------------------
  // mode: "auto"   → open around every prayer (rules below)
  //       "open"   → always show OPEN   (e.g. Ramadan, i'tikaf)
  //       "closed" → always show CLOSED (e.g. renovation)
  openStatus: {
    mode: "auto",
    opensAt: "",                       // a fixed time every day, e.g. "12:00"; empty = use opensBeforeDhuhr
    opensBeforeDhuhr: 30,              // doors open N min before the Dhuhr adhan (on Fridays: before the Jumu'ah khutbah)
    closesAfterIsha: 30,               // doors close N min after Isha iqamah
    // Extra open hours, days: 0=Sun … 5=Fri, 6=Sat
    extraHours: [
      // { days: [6, 0], from: "10:00", to: "12:00", label: "Weekend Qur'an class" }
    ],
    closedMessage: ""                  // e.g. "Closed for cleaning until Thursday"
  },

  // ---- Notifications -------------------------------------------
  // Sent: the adhan ("It's time for Dhuhr · Iqamah is in 10 minutes"), the masjid
  // opening and closing, and the imam's news. Nothing else.
  notifications: {
    adhanAudio: ""                     // URL of an adhan .mp3 you have rights to; empty = soft chime
  },

  // ---- Small things --------------------------------------------
  hijriOffset: 0,                      // shift the Hijri date ±1 day to match local sighting
  announcement: ""                     // fallback banner text; normally the imam posts it from /admin.html
};
