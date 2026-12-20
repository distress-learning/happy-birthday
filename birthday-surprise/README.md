# Birthday Surprise Website

A romantic, interactive birthday surprise website (HTML/CSS/JS) with 5 stages:
1. Birth date entry
2. Loading memories (4 seconds)
3. Interactive floating balloons
4. Cake cutting + photo/reveal
5. Romantic door + final letter

Current build status: PHASE 1 (Stage 1 + folder structure) is implemented; later stages are scaffolds and will be completed phase-by-phase.

## How to run (easy)
### Option A: Open directly
- Double-click `index.html` to open it in your browser.
- Note: some browsers restrict audio/local files in certain cases. If anything feels off, use Option B.

### Option B: Run a local server (recommended)
From the `birthday-surprise` folder:

**Using Python (installed on many PCs):**
```powershell
python -m http.server 8000
```
Then open: http://localhost:8000

**Using Node (if installed):**
```powershell
npx serve .
```

## How to personalize
Edit `js/config.js`:
- `name` – birthday person's name
- `birthDate` – the correct unlock date in `YYYY-MM-DD` format
- `photo` – path to your photo (example: `assets/images/her-photo.jpg`)
- `photoCaption` – text under the photo
- `music` – background music file (example: `assets/music/romantic.mp3`)
- `cutSound` – cake cut sound (example: `assets/sounds/cut.mp3`)
- `celebrationSound` – celebration sound (example: `assets/sounds/celebration.mp3`)
- `message` – final message on the last screen

## Replace the photo
1. Put your image in `assets/images/` (e.g. `my-photo.jpg`).
2. In `js/config.js`, set:
   `photo: "assets/images/my-photo.jpg"`
3. Refresh the page.

Tips:
- Use a good-quality portrait photo (JPG/PNG/WebP).
- The frame keeps the original aspect feel with a 4:5 portrait crop.

## Add music / sounds
1. Put files in:
   - `assets/music/` for background music
   - `assets/sounds/` for effects
2. Set the file paths in `js/config.js`.
3. Refresh the page.

Notes:
- Audio only plays after a user interaction (browser rule). Confirming the date starts the background music.
- If a file path is empty (`""`), that sound is simply skipped.

## Folder structure
```
birthday-surprise/
  index.html
  css/
    style.css
    animations.css
  js/
    config.js
    main.js
    animations.js
    cake.js
    celebration.js
  assets/
    images/
    music/
    sounds/
    fonts/
  README.md
```

## Quick test checklist
- Enter wrong date -> cute error shows
- Enter correct date (from config) -> unlocks to photo
- Photo loads and "One More Surprise" appears
- Swipe down the glowing line (mouse or finger) -> a triangular slice lifts from the cake
- After cut -> Happy Birthday reveal + confetti
- Background music starts when the date is confirmed

## Customizing the date
In `js/config.js`:
```js
birthDate: "2000-05-20", // YYYY-MM-DD
```
Use the exact format `YYYY-MM-DD`.
