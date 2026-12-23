# Rock Paper Scissors

One-player Rock/Paper/Scissors with any odd number of moves (3 or more) and a provably fair computer.
Built with React, Vite, Tailwind CSS and dnd-kit.

## Run

```
npm install
npm run dev
npm test
```

## How it works

- **Rules** (`src/lib/rules.js`): moves form a circle in the order set in Settings. Each move beats the `(n - 1) / 2` moves before it and loses to the `(n - 1) / 2` after it.
- **Fair play** (`src/lib/fairness.js`): when a round starts, the computer picks a move with a secure random generator, creates a new 256-bit key and shows `HMAC-SHA256(key, move)`. The move and the key are revealed after the player chooses. To check with another tool, use the move name as the message and the key as plain text (UTF-8), not decoded from hex.

The game runs in the browser, so a player can inspect the computer's move with developer tools. The HMAC proves the opposite direction: that the computer did not change its move.

## Deploy

The app is fully static: `npm run build` creates `dist`, which any static host can serve. On Vercel or Netlify, import the repository and keep the detected Vite settings. HTTPS is required because the browser's Web Crypto API only works in secure contexts.
