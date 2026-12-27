# Event invitation data structure

`src/data/settings.json` declares `schemaVersion: 1`. JSON is UTF-8. Translated fields use objects with nonempty `en` and `ar` strings. Image objects contain a public `src` and translated `alt`. Public file paths begin with `/` and resolve under `public/`.

| File | Contents |
| --- | --- |
| `event.json` | Event identity, host and hero copy, local date and time, IANA timezone, and portrait and fallback images |
| `schedule.json` | Ordered timeline and time labels |
| `venue.json` | Translated venue, photo, optional directions URL |
| `guestInfo.json` | Guest guidance |
| `gallery.json` | Optional gallery images |
| `settings.json` | Schema version, default language, demo status, WhatsApp recipient, guest limit, deadline, section switches |
| `theme.json` | Color tokens, font stacks, and decorative image |

Run `npm run validate` after editing. It checks the current schema, expected field types, local assets, schedule and deadline, and safe external destinations. RSVP entries are temporary form state and do not form part of the JSON data.


## Fields and constraints

- **Event** requires a lowercase, hyphen-separated `id` and the bilingual fields `initials`, `name`, `hosts`, `type`, `heading`, `message`, `cta`, `pastMessage`, `celebrationTitle`, `celebrationIntro`, `rsvpIntro`, and `closing`. Supply `localDateTime` as `YYYY-MM-DDTHH:MM` with an IANA `timezone`, and provide a `heroFallback` image. `personalPhoto`, `celebrationPhoto`, and the `logo` path are optional.
- **Venue** requires bilingual `heading`, `name`, `location`, and `description`. `image`, bilingual `parking`, and bilingual `accessibility` are optional. `mapsUrl` takes a supported HTTPS Google Maps link or an empty string.
- **Schedule** is an array. Each entry needs a unique `id`, bilingual `title`, `time` in 24-hour `HH:MM` or null, integer `order`, and boolean `visible`. `description` and `icon` are optional. Supported icons are `rings`, `dinner`, and `music`.
- **Guest info** accepts optional bilingual `dressCode`, `requirements`, and `notes`. **Gallery** is an array of image objects with unique IDs and optional bilingual `caption`.
- **Settings** requires `schemaVersion` of 1, `defaultLanguage` of `en` or `ar`, boolean `demo`, `whatsapp` as a string, and an integer `maxGuests` from 1 to 50. A nonempty `rsvpDeadline` uses the event timezone and must be at or before the start. Set boolean values for `sections.countdown`, `celebration`, `venue`, `guestInfo`, `gallery`, and `rsvp`.
- **Theme** uses six-digit hex colors for `primary`, `secondary`, `accent`, `coral`, `background`, `surface`, `text`, and `border`. `headingFont`, `bodyFont`, `arabicFont`, `contentWidth`, and `gutter` are CSS value strings. `botanical` is an optional image path.
- **Assets** use paths such as `/images/venue.webp` with letters, numbers, hyphens, or underscores. The validator accepts WebP, PNG, JPEG, AVIF and SVG. Keep these field names and types for future designs sharing schema version 1.
