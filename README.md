# THE NEXT CHAPTER: Event & Invitation Website demo

THE NEXT CHAPTER is Safhatech's third Digital Invitation design. It is a graduation celebration invitation for Lina Sabbagh, a fictional graduate. It uses the Event & Invitation master's data structure and behavior, the same engine as Lea & Elias and ÉTOILE. Its own identity is youthful and editorial, in deep plum, coral and butter yellow. The tagline is "One chapter ends. The celebration begins."

The graduate, venue, dates and details are all fictional demonstration content.

## Run locally

Use Node.js 22 LTS or newer, and run these commands from this folder.

```sh
npm ci
npm run dev
```

`npm run dev` validates the data first.

Before handover, run `npm run validate`, `npm test` and `npm run lint`. `npm run build` validates the data and builds into `dist/`. Use `npm run preview` to review that build.

## What it includes

- **Hero:** shows the event type, then the large headline ("The next *chapter*"), the graduate's name, the date, start time and venue. An RSVP button sits underneath. The layered photo composition has a portrait, colour shapes, confetti and a graduation seal showing the event year. A coral ribbon repeats the type, name and date.
- **Personal message:** the invitation message, shown as a large quote with a second photo.
- **Event details:** a ticket showing the date, start time, venue and location, and dress code. Other guest notes appear below it.
- **Celebration story:** the celebration title, text and photo, with the evening's schedule shown as numbered "chapters".
- **Gallery:** an editorial photo grid with captions, plus a full-screen viewer. Arrow keys move between photos (mirrored in Arabic).
- **Countdown:** a live countdown to the start time in the venue's timezone. After the start, it shows the "party has started" message instead.
- **RSVP:** name, attendance, number of guests (up to `maxGuests`) and a message.
  - The form is validated and the deadline is enforced.
  - A review dialog prepares the WhatsApp message.
  - In demo mode you can only copy it. Nothing is sent.
- **Location:** the venue photo, name, location and description, with parking and accessibility notes. A directions button appears only when a Google Maps link is set.
- **Footer:** the closing line, the hosts, the date and venue. A contact link appears when a live WhatsApp number is set.
- **Language and layout:**
  - English and Arabic, with a right-to-left layout for Arabic.
  - The language choice is saved in the browser.
  - The layout works at phone, tablet and desktop widths.
- **Motion:**
  - The hero animates in once, and sections fade up as you scroll.
  - The seal turns slowly and the ribbon scrolls slowly.
  - All motion is switched off when the visitor's system asks for reduced motion.

There is no RSVP inbox, database or payment. Replies only reach the hosts if a guest sends the WhatsApp draft on a live invitation.

## How it works

- **Content:**
  - `src/data/` holds everything editable: event, schedule, venue, guest information, gallery, settings and theme.
  - `src/locales/` holds the interface text, with the master's 40 keys.
  - The schema is the master's and is documented in `DATA_STRUCTURE.md`.
- **Behavior:** these files are the master's, unchanged:
  - `src/utils/`
  - `src/components/Rsvp.jsx` and `src/components/Dialogs.jsx`
  - `src/content.js` and `src/main.jsx`
  - `scripts/` and the tests
- **THE NEXT CHAPTER's own files:**
  - the layout in `src/App.jsx` and the styles in `src/index.css`
  - the fonts in `public/fonts/` and the images in `public/images/`
  - `index.html`
- **Content mapping:**
  - `heading` is the large hero headline, and its last word is set in coral italic.
  - `message` is the personal message.
  - `heroFallback` is the second photo beside the message. It appears there only when a `personalPhoto` is set; otherwise it becomes the hero photo.
  - The theme's optional `botanical` image holds the confetti decoration (`/images/confetti.svg`).
- **Browser storage:** only the language choice is saved, under `safhatech:event:lina-graduation:language`.

## Stack

- React and React DOM, built with Vite.
- Tailwind CSS as the base, and Lucide React for icons.
- Self-hosted fonts under the SIL Open Font License: Fraunces (headings), Instrument Sans (text) and Alexandria (Arabic). Their licence files are in `public/fonts/`.

## Deploy

When you're approved to deploy, use this folder as the project root. Install with `npm ci`, build with `npm run build`, and publish `dist/`. It is a single page, so it needs no route rewrites or environment variables.

## Photography

The photos are from Pexels and are used under the [Pexels license](https://www.pexels.com/license/). They were cropped and converted to WebP. The people shown are models, not the fictional graduate. For a real invitation, use the graduate's own photos. `confetti.svg` and `event-favicon.svg` were drawn for this design.

| File in `public/images/` | Pexels photo ID |
| --- | --- |
| `graduate.webp` | 8106653 |
| `confetti-friends.webp` | 8106648 |
| `park-walk.webp` | 8106656 |
| `rooftop-terrace.webp` | 31767815 |
| `confetti-throw.webp` | 8106659 |
| `seated-trio.webp` | 8106686 |
| `diploma.webp` | 8106667 |
| `three-graduates.webp` | 8106649 |
| `selfie.webp` | 8106677 |
