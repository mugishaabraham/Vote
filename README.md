Animated Voting App (Front-end demo)

What this is
- A single-page static web app (HTML/CSS/JS) demonstrating a voting flow:
  - Voter enters credentials (name + voter ID)
  - Voter sees candidate cards and chooses one to vote for
  - Voter signs on a canvas to confirm their vote
  - Vote and signature are stored locally in localStorage
  - Simple admin view shows tallies and recorded votes

Notes and limitations
- This is a demo storing data in the browser only. For production you'd need a backend, secure authentication, and tamper-proof storage.
- Duplicate prevention here uses client-side localStorage only and is easily bypassed.

How to run
1. Open `index.html` in a modern browser (Chrome/Firefox/Safari). No server required for the demo.

Files
- `index.html` — main UI
- `styles.css` — styling and animations
- `app.js` — client-side application logic

Next steps (suggestions)
- Add a backend (Node/Express + DB) to store votes securely
- Use proper authentication and server-side vote deduplication
- Enhance UI/UX and add transitions for mobile screens

