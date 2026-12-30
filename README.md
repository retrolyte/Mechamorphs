# Mechamorphs

A 3D transforming-mech war game. Every mech is built in code with three.js (0.160, WebGL2): no model files. It ships as a Windows program (Electron) and an Android app, and plays with an Xbox controller, mouse and keyboard, or touch.

**Current version: 1.28.2**

## Classes and frames

| Class | Frames |
|---|---|
| Assault | Wolf, Falcon |
| Heavy | Gorilla, Howitzer |
| Support | Truck, Railgun |
| Scout | Helicopter, Scorpion |

Each frame can be built as **Heavy build** (the original exposed frame with mix-and-match parts) or **Slender build**.

## Modes and maps

- **Conquest:** two bot teams and five flags.
- **Convoy:** attackers push the hauler and defenders stop it. Before each round there's a 10-second class pick with fixed slots (2 Support, 2 Scout, 1 Heavy, 1 Assault), then a 45-second setup.
- **Attrition:** each side starts with tickets. Every mech lost costs one, and holding more flags than the other side drains theirs. Teams fight in squads of four and can drop in on a squadmate who is clear of fighting.
- **Story:** you and Switch start as bare frames.
- **Maps:**
  - **Karst:** red desert canyon with a river, mesas, a village, ruins, a junkyard and a rail yard.
  - **Harrowgate:** a city on three islands joined by four bridges.
  - **Greywater:** a river city about 6.2 × 5.3 km, roughly ten times Harrowgate. Seven districts (Old Quarter, Crown, Thornwood, Kalvo, Foundry Row, the Scar, Saltgate), six street bridges, three raised highways and 12 flags. Attrition only, 24 a side in six squads of four. PC only for now. About five minutes in, each side gets a sky carrier: a giant mech folded up and lying face down, with the flight deck on its back: fists out front, the head between them, arms folded at its sides, legs running back and climbing like a tail with the soles of its feet as engines, all of it hung with rams, hoses and joint pins like the smaller frames. Two shoulder cannons on top lob heavy shells down onto the city: man one, aim at the ground, and a ring shows where it will land. Bots crew both carriers too: up to four from each side come in on deck and take the shoulder cannons first, then the broadsides and deck guns, and after a shift they step off and drop into the fight, the backpack as the bridge, and six lift fans in its shoulders, elbows and hips. Come in on your side's deck, man its guns, or step off and drop into the city. Break four fans, or three on one side, and it comes down where it is and stays there as a wreck. Losing it costs 40 tickets.
  - **The Pass:** story only.

Terrain can be deformed: howitzer shells, missiles, breach charges, the gorilla's pounce and the falcon's dive dig craters into the ground grid.

## Repository layout

```
game/           the game itself: plain ES modules, index.html, textures (.webp)
windows/        Electron shell (main.js, preload.js, package.json, icon) and pack.sh
android/        Android wrapper (manifest, Java WebView activity, resources) and build.sh
tests/          headless test and film scripts (Playwright), benchmarks
tools/voice/    voice processing: nexus/ mixes the Nexus voices, lines/ cuts and packs voice lines
docs/media/     screenshots and design sheets
```

## History

Every saved build of the game is a commit, oldest first ("Game snapshot 3" to "Game snapshot 45"), dated when it was made. To see the game as it was at any point, check out that commit and open `game/`.

## Running it

The game needs to be served over HTTP (ES modules don't load from `file://`):

```
cd game
python3 -m http.server 8000
# open http://localhost:8000
```

Online it loads three.js and the Exo 2 font from CDNs. The Windows and Android builds bundle both.

## Building

The build scripts were written for the machine they were developed on, so the paths at the top of each one need changing for yours.

**Windows:** `windows/pack.sh GAME_DIR VERSION`. It copies the game into the Electron app, swaps the CDN links for bundled files, adds Quit and full-screen settings, and zips it. It needs an Electron runtime and `three` from npm.

**Android:** `android/build.sh`. It needs the Android SDK (platform 23), aapt, javac, dalvik-exchange, zipalign and apksigner. The signing key isn't in the repo. Set `FF_STOREPASS` to your keystore password, and keep `key.jks` next to the script. If there's no key, the script makes a new one, but an APK signed with a different key can't update an install signed with the old one.

## Tests

`tests/` holds the Playwright scripts used during development. They also have hard-coded paths. Run `npm install` there first. Useful ones:

- `ai.cjs`, `fai.cjs`: bot-only matches with stats
- `cv45.cjs`: a full Convoy match
- `stp45.cjs`: the story
- `fpl.cjs`: playing the falcon
- `bench.cjs`: crater cost per frame

## Online play (Conquest)

`server/` is a small Node relay with room codes. It also serves the web version of the game from `game/`.
The host's game runs the match; friends take bots' places and drive their own mechs.

Deploy on Render: New → Blueprint → pick this repo. `render.yaml` sets up a free web service.
The games look for `https://mechamorphs.onrender.com` by default. If Render gives the service a different address, put it in Online → Server in the game.
A free service sleeps after about 15 minutes without players; the game wakes it up, which takes up to a minute.

Local test: `cd server && npm install && GAME_DIR=../game PORT=8301 node index.js`, then `node tests/mp.cjs 40` from the tests folder.

**Proving Ground** (test map): a flat concrete lot with eight buildings built a new way, as hollow concrete shells: wall panels smaller than a storey, a floor slab every storey, columns and a roof. A blast punches a ragged hole with torn edges, rebar and scorch, and you see the floors and rooms inside; whole storeys still give way and buildings still come down. Conquest only, three flags, and no bots, so you have the place to yourself. Falling buildings hit the buildings round them: the one hit is smashed in where it was struck, the falling one crumbles there and leans on it, grinding in, and if the other gives way it comes down too, tipping the same way, so a row can go over like dominoes. Whatever comes down leaves a mound of broken concrete you can climb. Buildings come down the way real ones do: a section at the edge with nothing under it drops out and leaves the rest standing with its floors open; even damage to a low storey makes the building sink onto it, a storey or two shorter and leaning, or now and then pancake all the way down into a stack of floors; lopsided damage, or a tall slim tower, tips over, folding as it goes and shedding pieces all the way down. This is where the new buildings get tried before they go into the cities.

**Ledges (1.43):** jump at a wall whose top is within reach and the mech catches the edge and pulls itself up: both hands up on the edge, a pull, a knee over the top, a push down with the hands, then it stands a few metres in from the edge. Climbs end the same way instead of throwing you over the top. Pressed against a wall about a storey high, jump vaults straight onto it. Climbing itself now reaches quickly and pulls slowly, hand over hand. The gorilla pulls itself up the same way. Bots use all of it.

**Climbing, redone (1.44):** hands and feet are now solved to real points on the wall. A grip stays where it is while the body climbs past it, then lets go and arcs up to a new hold, hands and feet taking turns, knees bending against the wall; the body leans and turns toward the reaching hand, and breathes when you hang still. Pull-ups go in stages: a dip as the hands catch, hips up to the edge with the arms pushing down, a knee onto the top, then stand. Jumping at a wall up to about a storey high while moving now vaults it in one arc: one hand on the edge, knees tucked, the other arm swinging out, and you land running at the speed you came in with. Catching an edge while falling fast swings a little first.

**Fold tricks (1.45):** the fold button does more. *Fold-dodge:* the first instant of a fold can't be hit, once every 3 seconds. *Fold-cancel:* fold again early in a fold (on a controller, tap Y) and you snap back to the mech. *Fold-reload:* fold once a reload is past a third of the way and the magazine slams home instead of the reload being lost; with a cancel, that's a fast reload for anyone who learns it. *Drop-fold:* fold in the air into a wolf, gorilla, scorpion or truck and you land straight into a fast run. Bots use the dodge and the reload trick now and then.

**A new walk (1.46):** mechs walk on planted feet. Each foot is set down at a real point on the ground and stays there while the body moves over it, then lifts and swings on an arc to where the hip will be halfway through its next step; the legs are solved to reach their feet from the model's own joints, so nothing slides (a planted foot moves less than a hundredth of a unit a frame in testing). The hips crouch like a heavy machine, rise over each leg at a walk and sink into it at a run, and ride a spring that dips on every footfall. The body twists with the stride, rolls over the planted hip, banks into turns and leans into a push; the upper body lags a start and overshoots a stop. Feet roll off the toe and land heel first, turning on the spot takes small steps, the first step from standing goes at once with the trailing foot, and feet find the ground under them (kerbs and rubble, not crates). Footstep sounds, dust and a small shake come from the foot that landed. Also fixed: climbing hands and feet on the slimmer frames were placed for the wider frame.

**The rest of the body (1.47):** the upper body rides on springs: recoil kicks it back and settles, a fast turn drags it a little behind, a hit knocks it, a dash throws it and a landing folds it; the head steadies against all of it. Jet skating is rebuilt on the leg solver: both feet glide on the real ground while each leg takes long pushing strokes, out and back, then lifts and sweeps forward. When falling, the legs reach for the ground as it comes up, and the landing flows into the walk. Fixed: a match could freeze when a shell was fired with no position (a mech whose leg solve divided by zero on a beast rig, its gun pose going bad). The solver now refuses a broken answer, every joint is checked each frame, shots with impossible speeds are capped or dropped, shots that leave the world vanish, and blasts at impossible positions are ignored. Springs now take small steps on long frames, so far-away mechs stay calm.

**Intro, killcam, ending (1.48):** a match now opens with a flyover: the camera sweeps over the map and its flags on a smooth curve under letterbox bars, with the map name, the mode and what to do, and comes down exactly where the spawn screen's camera starts. When you go down, a killcam plays the last few seconds again from over your killer's shoulder: the game keeps a rolling four-second record of every nearby mech, down to each joint, plus the shots in the air and the blasts, and replays it only in the frames it draws while the match goes on underneath. The last second plays in slow motion, a far shot gets a tighter lens, and a card names who did it, with what, and how much armor they had left; respawn comes sooner after it. The end of a match goes to slow motion, then the camera comes round the front of your mech (or the nearest of your side still standing) under Victory, Defeat or Draw. Any key, click, tap or the A button skips the intro and the killcam; Settings can switch either off. Cameras in all three come in closer rather than climb onto a roof or look through a wall.

**1.42.1:** the loading screen names the map you are opening, says what it is, and shows a tip. The surface textures decode in the background instead of during the first frame, which takes most of half a second off every start and every map change (more on phones). The "Sound is off" notice is a small pill that no longer covers the class cards on phones.

**New menus (1.42):** each class card shows a one-line role, what it is good at and what to watch out for (from the game's real matchups, such as a howitzer being open from behind), and its next unlock. Picking a form plays the real transformation, and the camera slowly circles the mech when you leave it alone. A "What's new" card announces each update. Play with friends is a big button under Play, and Loadout, Films, Controls and Settings sit in one row. With a controller: Y plays with friends, X changes the mode or map, and the bumpers change class. The end-of-match screen shows Victory or Defeat with the mode, map and score; your best moment (the biggest burst of points within six seconds, caught as a picture you can save); your rank progress and points; anything you unlocked, with a button to try it; and Play again. The scoreboard folds away under it.

**Helicopter tricks (1.41):** dash (Shift, or B on a controller) while pushing sideways barrel-rolls, as before. A quick tap while pushing forward front-flips, sweeping the rotor through whatever is ahead and below. A quick tap while pulling back backflips and climbs away. Holding the button still boosts. Every trick dodges for a moment (land it as something hits you for a perfect dodge), and the next trick can start as the last one finishes, a little cheaper, with a callout for double and triple tricks. Bot helicopters use the flips too. Online messages changed for this, so everyone in a room needs 1.41.

**Faster start (1.40.1):** the bots' map of the ground is now worked out a few milliseconds at a time while the menu is up, instead of before it shows (pressing Play finishes anything left). Shaders compile in the background where the browser supports it, so the menu no longer freezes just after it appears. Settings shows how long the last start-up took, split into loading the game, getting ready and drawing the first picture.

**Simpler first screen (1.40):** the first screen now has two views. Play shows your class, its form, the next match (mode and map) and one big Play button, so a new player can start straight away. Loadout holds the parts, weapons, paint, builds and stats. The mode and map list opens from "Change mode or map", one mode per line with a short description. Menu sounds were reworked too: moving between options is a soft tick that varies in pitch and gets quieter if you click fast, picking a part is a lighter clank, and switching class plays the full transformation sound only after a pause.

**Harrowgate demolition (1.39):** Harrowgate's buildings now come down the same way. Every building there sinks, drops sections, tips and knocks into its neighbours like dominoes, and the collapse follows a seed per building so everyone in an online match sees the same thing. A heavy blast near you turns that building into a hollow concrete shell, so you see the hole, the floors and the rooms behind it; buildings far from you stay simple blocks to keep the frame rate up. A building that pancakes leaves its floors stacked in the rubble.
