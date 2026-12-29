# Cluele 🔍

A daily high-society mystery. Someone swiped something shiny at a very fancy party, and one of six guests did it. Six witnesses give statements, and exactly one is lying. Name the thief in four accusations. A wrong accusation reveals another statement.

Built for SyntaxHacks 2026.

## Try it
Live site: _add your Vercel or GitHub Pages URL here_. Use **Play a practice case** for unlimited extra puzzles.

## Run locally
No install or API key needed. It's a static site.
1. Open `index.html` in a browser, or run `npx serve` in this folder.

## How it works
- `game.js` generates each case from a seed (the date), so everyone gets the same daily puzzle.
- Each case has six witness statements: simple traits, either/or statements, and relationship clues like "same room as". Exactly one witness lies. The generator keeps only cases where one suspect contradicts exactly one statement, and where at least two others are near misses, so it always has a single answer and can't be solved by elimination alone.
- Streaks and results are saved in the browser's localStorage. There is no backend.

## What I used
- Plain HTML, CSS and JavaScript, no frameworks
- Fredoka font via Google Fonts
- Claude (AI assistant) helped write the code and this README
- All characters, illustrations (generated as inline SVG) and clue text were written for this project
