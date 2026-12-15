# Who's Who? What's What?

A dedicated two-player ESL vocabulary duel. Students ask yes/no questions in English, eliminate cards and race to identify their partner's private card.

## Start a class

1. Double-click `classroom.bat` (Node.js 22+). It installs dependencies if needed and starts the server on port 8792.
2. Open `http://localhost:8792/teacher` and sign in. The server uses the same teacher password hash as the sibling HelloChat project when available, or prints a temporary password on startup. It does not copy credentials into this project.
3. Choose a deck and open a class. Share the six-digit PIN and the student LAN address printed in the terminal. Students enter a name and PIN; pairs are created automatically. The server needs to remain running.

The local version is intended for a trusted classroom network. Windows may ask whether Node.js can communicate over private networks. School Wi-Fi can isolate devices; in that case use a permitted classroom network. Do not expose this plain-HTTP server to the public internet. PinPlay Google sign-in and Cloudflare deployment are not wired into this first version.

## Student experience

- A private card, a shared vocabulary board and a conversation are shown together.
- Ask one question, answer your partner, then take your turn. Tap cards to cross them out or restore them. Select **I know it!** to make a guess.
- The teacher can set the minimum questions before a guess and the number of incorrect guesses allowed.
- Both players can request a rematch, or return to the pairing queue.
- Question syntax and English spelling are checked on the server. If AI is configured, moderation checks each question before posting and grammar suggestions offer a corrected version. Students can keep their original wording. AI is advisory for grammar, not a guarantee of correctness.

## Deck studio

Eight starter themes: people, animals, food, things, jobs, places, transport and action verbs. The people deck uses PinPlay's illustrated avatar parts. Other starter decks use emoji, and teachers can add photos or animated GIFs.

Create 6–36 cards by typing words, pasting a word list, importing JSON, or generating an AI deck. Search pictures and GIFs through PinPlay, review each result, or upload files. Batch upload matches filenames to existing words or creates new cards. Batch picture search walks through cards without pictures, with a skip option. Review all AI-generated content and search results before saving.

Custom decks and downloaded/uploaded media are saved locally in `.data/`. JSON exports reference local media by URL, so keep a copy of `.data/` when moving the library to a different machine. Live classes, sessions and chat are in memory and reset on server restart. Teacher monitoring includes live conversation logs and blocked-message incidents.

## Configuration

Optional `.env` values: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_GRAMMAR_MODEL`, `OPENAI_DECK_MODEL`, `CREATE_PASSWORD_HASH`, `PORT` (environment variable for port). If not supplied, supported values are read from the adjacent HelloChat `.dev.vars`. Secrets stay server-side. `WW_AI_OFF=1` disables AI for offline testing. AI features may incur provider charges. PinPlay's photo/GIF API needs its existing configuration and internet access.

## Reused source

- HelloChat: English spelling engine, safety rules, grammar feedback, moderation, vocabulary sets, avatar renderer and protocol types.
- PinPlay via HelloChat: avatar artwork and media search API.
- Communicator: picture search/download and image validation.
- New code: standalone game engine, class pairing, WebSocket server, deck studio and game interface.

## Tests

`npm test` — game rules and deck validation.

`node --experimental-strip-types tests/integration.mjs` — real HTTP/WebSocket server, PIN, pairing, private state, moves, rematch, closing.

`node --experimental-strip-types tests/browser.mjs` — real Chrome browser workflow (Windows Chrome installation), including teacher and two student sessions, portraits, chat, mobile and deck editing. Screenshots are saved in `.data/screenshots/`. Tests disable external AI calls.
