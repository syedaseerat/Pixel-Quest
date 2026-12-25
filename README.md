![Pixel Quest — The Blossom Trail. A swordswoman stands beneath the cherry blossoms, facing the castle across the lake.](screenshots/blossom-trail.gif)

# Pixel Quest · The Blossom Trail

A side-scrolling platformer built with **JavaScript, HTML Canvas and Web Audio**. Start with three hearts in Blossom Meadows, collect enough coins to open each gate and face the Knight Titan at the end of Moonlight Castle.

| Blossom Meadows | Enchanted Forest | Moonlight Castle |
| --- | --- | --- |
| ![The heroine lands on a platform above spikes and a hopping mushroom.](screenshots/blossom-meadows.png) | ![Petal Burst surrounds the heroine in the forest.](screenshots/enchanted-forest.png) | ![The Knight Titan raises his sword at the start of a practice duel.](screenshots/knight-titan.png) |
| Collect 5 coins. Time your jumps over spikes. | Collect 8 coins. Ride moving platforms past bats and orbs. | Collect 10 coins and defeat the Titan to unlock the final gate. |

## Play offline

Choose **Code → Download ZIP** on GitHub. Extract the folder, keep `index.html` and `sketch.js` together, and open `index.html` in a browser. No package installation or server is required.

Choose **New Game** for the full adventure or **Stages → Titan Duel** to practice the boss fight without changing your saved run. Tap the on-screen controls on a phone or use the keyboard.

| Action | Keyboard |
| --- | --- |
| Move | ← and → or A and D |
| Jump | ↑ or W. Release and press again for a double jump. |
| Swing the sword | Space. Hold to keep swinging. |
| Cast Petal Burst | Z hits nearby enemies on both sides. |
| Cast Moonbeam | X fires in the direction you face. |
| Pause or resume | P or Esc |
| Toggle music | M |

**Boss tip** · A sword hit deals 5 damage, Petal Burst deals 15 and Moonbeam deals 25. At 50 of his 100 HP, the Titan adds a ground shockwave to his swing. Watch for the warning, then jump.

## Inside the code

The game started as a p5.js sketch. The [browser entry point](index.html) supplies the drawing functions it needs offline. The [game code](sketch.js) draws the sprites and scenery and synthesizes the soundtrack in the browser.

- **[Movement and collision](sketch.js#L483)** track the hero's feet before and after each jump. Crossing a platform from above triggers a landing. Jumping through it from below keeps the hero moving.
- **[Combat](sketch.js#L662)** marks each enemy hit during a swing. A single swing can hit several enemies, but each takes damage only once.
- **[Saving progress](sketch.js#L1033)** stores the current run in browser storage when available. Flags protect collected coins when the player loses a heart. Reopen the game in the same browser and location to continue.
- **[Music](sketch.js#L3067)** combines a melody, chords and bass for each world using the Web Audio API.

## Try a change

In [the first stage](sketch.js#L38), change the first coin from `[160, 336]` to `[200, 336]`. Save, refresh and select **New Game**. The coin moves 40 pixels to the right while its height stays the same.
