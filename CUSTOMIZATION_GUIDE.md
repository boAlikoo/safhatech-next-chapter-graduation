# Customize a THE NEXT CHAPTER invitation

Copy this `Source-Code/` folder for each graduate. Leave out `node_modules`, `dist` and any Git metadata.

All everyday changes are in `src/data/`, `src/locales/` and `public/`. Keep `src/utils/`, `src/components/` and `scripts/` as they are, because they are the shared invitation behavior. The full field list is in `DATA_STRUCTURE.md`.

Every text field has an English and an Arabic version: `{ "en": "…", "ar": "…" }`.

## 1. The graduate, date and hero: `src/data/event.json`

| Field | What it controls | Example |
| --- | --- | --- |
| `id` | Stable lowercase ID, used for the saved language | `lina-graduation` |
| `initials` | Monogram in the header | `LS` |
| `name` | The graduate's name in the hero, under the message, and in the page title | `Lina Sabbagh` |
| `hosts` | The large signature in the footer | `Lina & the Sabbagh family` |
| `type` | Small line above the headline, the ticket title, and the page title | `Graduation celebration` |
| `heading` | The large hero headline and the countdown title. The last word is set in coral italic. | `The next chapter` |
| `message` | The personal message (also the page description) | `One chapter ends. The celebration begins. …` |
| `cta` | Hero button text (links to RSVP) | `RSVP to celebrate` |
| `localDateTime`, `timezone` | Start time at the venue, with no offset | `2027-07-10T19:00`, `Asia/Beirut` |
| `pastMessage` | Shown instead of the countdown after the start | `The party has started. …` |
| `celebrationTitle`, `celebrationIntro` | The story heading and text above the schedule | `How the night unfolds` |
| `celebrationPhoto` | Story photo (optional) | `/images/park-walk.webp` |
| `personalPhoto` | Hero portrait. Set it to `null` to use `heroFallback` in the hero instead. | `/images/graduate.webp` |
| `heroFallback` | Required backup hero photo. It also appears beside the message when a `personalPhoto` is set. | `/images/confetti-friends.webp` |
| `rsvpIntro`, `closing` | The RSVP introduction and the footer's closing line | |
| `logo` | Optional monogram image instead of `initials` | `null` |

Images are objects with a path and bilingual alt text:

```json
"personalPhoto": { "src": "/images/graduate.webp", "alt": { "en": "A graduate in cap and gown", "ar": "خرّيجة بالقبعة والثوب" } }
```

Photo sizes:

| Photo | Size | Notes |
| --- | --- | --- |
| Hero portrait | About 1000 × 1250 (portrait) | Keep the face in the upper third. The frame crops from the top. |
| Hero fallback and message photo | About 1600 × 1070 (landscape) | |
| Story | About 1000 × 1250 (portrait) | |
| Venue | About 1600 × 1070 (landscape) | |
| Gallery | Portrait or landscape | The first photo of every five is shown large, so make it a strong one |

Save photos as WebP, at around 50–200 KB each.

## 2. Schedule: `src/data/schedule.json`

```json
{ "id": "dinner", "time": "20:30", "title": { "en": "Dinner on the terrace", "ar": "العشاء على التراس" },
  "description": { "en": "Long tables and mezze", "ar": "طاولات طويلة ومازة" },
  "icon": "dinner", "order": 3, "visible": true }
```

- **Times:** use 24-hour `HH:MM`. Use `null` for an untimed item, which shows "Afterwards".
- **Icons:** optional, and must be one of `rings`, `dinner` or `music`. For a graduation, leave `icon` out or use `dinner` or `music`.
- **Numbers:** the "01, 02 …" chapter numbers come from the order automatically.
- **Order and visibility:** `order` sets the order, and `visible: false` hides an item without deleting it.

## 3. Venue and guest details: `src/data/venue.json`, `guestInfo.json`

**`venue.json`**
- `heading`, `name`, `location` and `description` are required. `image` is optional.
- `mapsUrl` takes an HTTPS Google Maps link. Use an empty string to hide the directions button.
- `parking` and `accessibility` are optional and appear in the Location card.

**`guestInfo.json`**
- `dressCode` appears on the details ticket.
- `requirements` and `notes` appear under the ticket.

All guest details follow `sections.guestInfo`. Only publish verified venue information.

## 4. Gallery: `src/data/gallery.json`

```json
{ "id": "diploma", "src": "/images/diploma.webp", "alt": { "en": "A graduate holding a diploma", "ar": "خرّيجة تحمل شهادتها" },
  "caption": { "en": "Signed, sealed, finally delivered", "ar": "موقّعة ومختومة، ووصلت أخيراً" } }
```

The `caption` is optional. When set, it appears as a yellow label on the photo and in the viewer. Set `sections.gallery` to `false` to hide the gallery.

## 5. RSVP and sections: `src/data/settings.json`

```json
{ "schemaVersion": 1, "defaultLanguage": "en", "demo": true, "whatsapp": "", "maxGuests": 3,
  "rsvpDeadline": "2027-06-30T23:59",
  "sections": { "countdown": true, "celebration": true, "venue": true, "guestInfo": true, "gallery": true, "rsvp": true } }
```

- **`maxGuests`:** the largest party, including the guest who fills in the form (1–50).
- **`rsvpDeadline`:** uses the event's timezone and must be at or before the start. An empty string disables it.
- **Demo mode:** keep `demo: true` and `whatsapp: ""` for portfolio demos.
- **Live invitation:**
  - Set `demo` to `false`.
  - Enter the host's verified WhatsApp number as international digits, without `+`.
  - Guests review their reply and choose whether to send it. The footer contact link appears too.
  - The site stores no replies.
- **Sections:** turn any section off with `false`. `celebration` controls the story and its schedule.

## 6. Colors and fonts: `src/data/theme.json`

| Key | Value | Used for |
| --- | --- | --- |
| `primary` | `#35233f` deep plum | Hero, ticket, RSVP and footer backgrounds, and headings |
| `coral` | `#f07868` vibrant coral | Buttons, the headline's last word, the ribbon, the countdown band and icons |
| `accent` | `#f3d77b` butter yellow | The graduate's name, the seal, the ticket stub, captions and the Location card |
| `secondary` | `#d9cbe3` muted lavender | The story section and soft text on plum |
| `background` | `#faf5ec` soft cream | Page background and the RSVP form |
| `text` | `#35233f` | Body text |
| `surface`, `border` | | Photo placeholders and lines |

`headingFont`, `bodyFont` and `arabicFont` name the fonts declared in `public/fonts/site-fonts.css`. To change a font:

1. Add its `.woff2` file and licence to `public/fonts/`.
2. Declare it in `site-fonts.css`.
3. Update `theme.json`.

`contentWidth` and `gutter` set the page width and side spacing. `botanical` points to the confetti decoration (`/images/confetti.svg`). Replace that file to change it, or remove the key to hide the confetti.

Keep coral for large text, buttons and decoration. Small coral text on cream is too low in contrast to read comfortably.

## 7. Text, metadata and icon

- **Interface text:** labels such as "Location", "Dress code" and the RSVP labels are in `src/locales/en.json` and `ar.json`. Keep the same keys in both files.
- **Page metadata:** update the title, description and `og:image` in `index.html`. The page also updates them from `event.json` after it loads.
- **Browser icon:** replace `public/images/event-favicon.svg`.

## 8. Check before sharing

1. Run `npm run validate`, `npm test`, `npm run lint` and `npm run build`.
2. Preview the page in both languages at phone and desktop sizes.
3. Complete a test RSVP through the review dialog.
