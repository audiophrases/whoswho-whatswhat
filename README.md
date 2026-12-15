# Who's Who? What's What?

A dedicated two-player ESL vocabulary duel. Students ask yes/no questions in English, eliminate cards and race to identify their partner's private card.

## Start a class

1. Double-click `classroom.bat` (Node.js 22+). It installs dependencies if needed and starts the server on port 8792.
2. Open `http://localhost:8792/teacher` and sign in. The server uses the same teacher password hash as the sibling HelloChat project when available, or prints a temporary password on startup. It does not copy credentials into this project.
3. Choose a deck and open a class. Share the six-digit PIN and the student LAN address printed in the terminal. Students enter the PIN and sign in with their existing PinPlay school Google account. Pairs are created automatically. For local HTTP sessions, explicitly enable **Allow random names (no Google account)** before opening the class. The server needs to remain running.

The local version is intended for a trusted classroom network. Windows may ask whether Node.js can communicate over private networks. School Wi-Fi can isolate devices; in that case use a permitted classroom network. Do not expose this plain-HTTP server to the public internet. PinPlay Google identity verification is integrated. Google sign-in in student browsers requires an HTTPS origin authorized in the existing Google OAuth client configuration (or an explicitly authorized localhost origin for testing). The default LAN HTTP link does not support Google sign-in. Cloud deployment and OAuth origin authorization are not configured automatically.

## Google sign-in

Google-only access is the default for new classes. The teacher may explicitly allow automatically generated random names when opening a class. Guests cannot choose or type names; the server assigns unique classroom-safe names using the same generator as HelloChat. Guest identities are marked as unverified. For signed-in students the server exchanges the Google credential with PinPlay, retrieves the roster identity and class, and rejects duplicate account joins. Student-supplied names and class names are ignored for authenticated joins. No new student account database is required.

`PINPLAY_API_URL` defaults to `https://api.pinplay.win`. To use Google sign-in from other computers, configure an HTTPS reverse proxy or HTTPS deployment with WebSocket support, authorize its exact origin in the existing Google OAuth web client, and set `WW_PUBLIC_URL` to that HTTPS origin. The teacher's Copy join link button then shares that address rather than localhost. Do not expose the unencrypted classroom server directly to the internet. Follow your school's data protection and network requirements.

The integration tests use a mock PinPlay service, not real student credentials. A live Google account sign-in must still be verified on the authorized deployment.

## Student experience

The secret card starts face down and wiggles until first checked in each round. Hold the card with a mouse, touch, Space or Enter to reveal it. Releasing, moving away, switching tabs or a game refresh hides it immediately. This protects against casual screen peeking; it does not prevent screenshots or inspection of one's own game data.

- Before joining, students can customize their detective with HelloChat's original avatar catalog and 43 character presets, or keep a randomly generated avatar. Their chosen appearance is shown beside their name, in chat and in the teacher's roster, and stays with them throughout the session and rematches. The wardrobe is visual only; HelloChat voice settings and saved account profiles are not shared.
- A private card, a shared vocabulary board and a conversation are shown together.
- Ask one question, answer your partner, then take your turn. Tap cards to cross them out or restore them. After asking one question, select **I know it!** on your next turn to make a guess. No additional questions are required.
- The teacher can set the number of incorrect guesses allowed. Every player must ask only one question before becoming eligible to guess.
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

`node --experimental-strip-types tests/auth.mjs` — Google-only default, rejection of unauthorized credentials and guest access, verified roster identity, duplicate account prevention, optional guests and pairing using a mock PinPlay server.

`npm test` — game rules and deck validation.

`node --experimental-strip-types tests/integration.mjs` — real HTTP/WebSocket server, PIN, pairing, private state, moves, rematch, closing.

`node --experimental-strip-types tests/browser.mjs` — real Chrome browser workflow (Windows Chrome installation), including teacher and two student sessions, portraits, chat, mobile and deck editing. Screenshots are saved in `.data/screenshots/`. Tests disable external AI calls.
