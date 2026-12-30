# keobiii1.github.io

My portfolio: **https://keobiii1.github.io**

It opens with one dot for each commit I made. The dots form my name, then sort themselves into projects. Each project has its own page, most with the need and what I built, and a label that says if it is live or still in development.

## Things to try

- **Try to double-book it:** two phones, one time slot, inside the [Haven Claws page](https://keobiii1.github.io/#haven).
- **Make fair teams:** luck against the real team maker, inside the [volleyball page](https://keobiii1.github.io/#volleyball).
- **Drag the line:** a screen recording at 27 MB and at 4 MB, side by side, inside the [compressor page](https://keobiii1.github.io/#compressor).
- **Walk around my office:** a pixel office drawn in code on a canvas.
- **Approve a plan:** the belt in the AI section stops until you say yes.
- **Beat Expert** at [Under the Sea TicTacToe](https://keobiii1.github.io/tictactoe/), a 2024 school project by a team of four.
- **See the old designs:** the first three versions still work, in `versions/`.

## How it's built

Plain HTML, CSS and JavaScript. There is no framework, animation library or build step, so GitHub Pages serves the files as they are.

| File | What it does |
|---|---|
| `index.html` | The home page and the project pages |
| `dots.js` | The commit dots |
| `office.js` | The playable office |
| `teams.js` | The volleyball demo, with the same team maker code as the real app |
| `squeeze.js` | The compressor's compare picture and its tile |
| `relay.js` | The AI team's conveyor belt. It stops at Approve until you answer |
| `clips.js` | The clip pipeline's tile |
| `buddy.js` | The pixel me beside each heading. Try dragging him |
| `brain.js` | A map of my notes, exported from my Obsidian vault without the note titles |
| `track.js`, `back.js` | The side track, and going back to where you were |
| `scribe/`, `nexus/` | Pages about my day job, with demos on made-up data |
| `.githooks/pre-commit` | Adds a fingerprint to script and style links, so visitors never get old scripts with a new page |

## What I traded away

Without a framework there is nothing to build or update. The price is that some styles live in two files, and I have to change both.

## Who did what

I planned it, made the decisions and tested it. AI agents typed the code and the first drafts from my directions.

## Run it locally

Clone the repo and open `index.html` in a browser.
