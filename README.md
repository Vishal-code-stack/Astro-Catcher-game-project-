# Astro Catcher: Cosmic Arcade

A single-file HTML5 canvas arcade game. Catch stardust and energy cores, dodge debris and
blockers, survive five sectors and destroy the Void Maw.

## Run
Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari). No install or server needed.
An internet connection is only used for the Space Grotesk font; the game falls back to system fonts offline.

## Controls
- Move: Left/Right arrows, A/D, mouse, or touch drag
- Dash (unlocks after Sector 1): Space
- Pause: Esc or P
- Gamepad: stick or D-pad to move, A to dash, Start to pause

## Features
- 5 sectors with rising difficulty, timers in sectors 3-4, boss fight in sector 5
- Power-ups: shield, magnet, time dilation, warp dash
- Combo multiplier, 3 difficulty levels, 5 achievements
- Menus: main, sector select, settings (volume, difficulty, fullscreen, reset), pause, game over, victory
- Progress and settings saved in the browser (localStorage)
- Synthesized music and sound effects (Web Audio)

## Structure
- `index.html`: page markup
- `css/style.css`: styling and menu layout
- `js/game.js`: all game logic, art (drawn on canvas) and audio (generated)
