// What the hub contains. Add a subject by adding a block to SUBJECTS.
// A subject needs `texts` (literature), a `hero` colour, and a picture in art.js under its id. It gets Vocabulary, Grammar, Constructions and
// Sentences as well if it has `language: true` and a data file (hub/<id>.js) like latin.js.
window.HUB = {
  SAVING: true,          // false = the site remembers nothing between visits
  TEXTS_AT: '',          // '' on the live site; a full address only in previews
  OLD: 'old/',
  SUBJECTS: [
    { id: 'latin', name: 'Latin', language: true, lang: 'la', hero: { bg: '#62b6f3', ink: '#04243f' },
      tiles: ['verbum', '-ibus', 'ut … ne', 'urbe capta'], texts: [
      { to: 'gellius-pliny/', art: 'gellius', bg: '#7a3510', title: 'Gellius and Pliny', kind: 'Prose', about: 'Androcles and the lion, and the dolphin of Hippo' },
      { to: 'pyramus-thisbe/', art: 'pyramus', bg: '#54132f', title: 'Pyramus and Thisbe', kind: 'Verse', about: 'Two lovers in Babylon, divided by a wall' } ] },
    { id: 'greek', name: 'Greek', language: true, lang: 'grc', hero: { bg: '#003968', ink: '#ffffff' },
      tiles: ['λόγος', '-ομεν', 'ὥστε', 'τῆς νυκτός'], texts: [
      { to: 'herodotus/', art: 'herodotus', bg: '#003968', title: 'Tales from Herodotus', kind: 'Prose', about: 'Arion and the dolphin, Euenius, and the suppliants at Cyme' },
      { to: 'odyssey-10/', art: 'odyssey', bg: '#0d4a3c', title: 'Odyssey 10', kind: 'Verse', about: 'Odysseus and his men on the island of Circe' } ] }
  ]
};
