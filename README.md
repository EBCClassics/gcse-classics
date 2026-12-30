# GCSE Classics — language and set texts, one website

Interactive study tools for the OCR 2027–28 set-text prescriptions
(Eastbourne College Classics). Everything runs in the browser; no data is
collected or sent anywhere, so the pages are safe to embed in Teams. The
hub and the new Herodotus and Pyramus sites also remember answers in the pupil's own
browser; set `SAVING` to `false` in `hub/config.js`, or at the top of that text's
`app.js`, to stop that.

## What's in the box

```
gcse-classics/
├── index.html            ← main page: the GCSE Classics hub (Latin and Greek)
├── hub/                  ← how the hub works
│   ├── config.js         ← the list of subjects and set texts, and the SAVING setting
│   ├── latin.js, greek.js  ← vocabulary, grammar, constructions and sentences
│   ├── app.js, hub.css   ← how it works and how it looks
│   ├── art.js, fonts/    ← pictures and fonts
├── old/index.html        ← the earlier landing page, linked from the hub
├── gellius-pliny/
│   └── index.html        ← Gellius & Pliny — 8-tab app (Latin prose)
├── pyramus-thisbe/
│   ├── index.html        ← Pyramus & Thisbe — new design (Latin verse)
│   ├── app.js, data.js, fonts/   ← same arrangement as herodotus/
│   └── old/index.html    ← the earlier tabbed version, linked from the new one
├── herodotus/
│   ├── index.html        ← Tales from Herodotus — new design (Greek prose)
│   ├── app.js            ← how it works (SAVING and PREVIEW settings at the top)
│   ├── data.js           ← the text, notes and questions
│   ├── fonts/            ← fonts, so nothing loads from another site
│   └── old/index.html    ← the earlier 12-tab version, linked from the new one
└── odyssey-10/
    └── index.html        ← Odyssey 10 (Circe) — 5-tool app (Greek verse)
```

The landing page links to each text by folder, so the whole thing works as a
single site the moment it is hosted.

## Deploying it (Netlify — the easy way)

1. Go to https://app.netlify.com/drop
2. Drag the whole `gcse-classics` folder onto the page.
3. Netlify gives you a URL (e.g. `your-name.netlify.app`). That URL is the
   landing page; each text lives at `.../gellius-pliny/`, `.../herodotus/`, etc.
4. In Teams, add a **Website** tab pointing at whichever URL you want — the
   landing page for the full set, or a single text's folder for one class.

Any static host works the same way (GitHub Pages, school web space, etc.):
just upload the folder and keep the structure intact.

## Updating one text on its own (the whole point)

Each text apart from Herodotus and Pyramus & Thisbe is a single self-contained `index.html` inside its own folder (for those two, edit `data.js` for content and raise the `?v=` numbers in `index.html` afterwards), so the
four apps never touch each other. To update just one text:

1. Build/export that text's new app as a single HTML file.
2. Rename it to `index.html`.
3. Drop it into that text's folder, replacing the old `index.html`.
4. Re-upload (drag the folder to Netlify again, or push the one changed file).

Nothing else changes — the landing page and the other three texts are untouched.

## Adding a fifth text later

1. Create a new folder, e.g. `catullus/`, and put its `index.html` inside.
2. Add one more entry to the subject's `texts` in `hub/config.js`, and a picture
   in `hub/art.js`. A new subject, such as Class Civ, is one more entry in
   `SUBJECTS` in the same file.
3. Raise the `?v=` numbers in the main `index.html`.

## Current tool sets

| Text                | Tabs | Tools |
|---------------------|------|-------|
| Gellius & Pliny     | 8    | Read · Translation · Word order · Translation test · Flashcards · Gap the text · Style · My progress (+ Classroom view) |
| Tales from Herodotus| 4 steps + Practise | Read (Greek · Word order · With English) · Translate (Write it · Fill the gaps) · Analyse (In the text · All notes) · Exam (4, 8 and 10 marks · How to) · Practise (mixed, vocabulary, flashcards, gaps, word order, style) · My progress (+ Classroom view, print) |
| Herodotus, old version | 12   | Read · Translation · Word order · Translation test · Flashcards · Gap the text · Style · Analysis notes · Exam technique · 4 & 8-mark questions · 10-mark question · My progress (+ Classroom view) |
| Pyramus & Thisbe    | 4 steps + Practise | Read · Translate · Analyse · Exam (8 marks) · Practise · My progress (+ Classroom view, print) |
| Pyramus, old version | 8   | Read · Translation · Word order · Translation test · Flashcards · Gap the text · Style · My progress (+ Classroom view) |
| Odyssey 10 (Circe)  | 5    | Read · Translation · Translation test · Flashcards · Gap the text |

Odyssey 10 can be upgraded to the full 8-tab shell (adding
Word order, Style and My progress) as a later job, one text at a time, without
disturbing the others.
