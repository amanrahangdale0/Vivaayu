# Vivek & Ayushi | Wedding invitation

## Open the invitation

On Windows, extract the ZIP and double-click **Open Invitation.cmd** in the project folder. Leave the terminal open while previewing the site. Press Ctrl+C there to stop it. The launcher uses Node.js 22.12 or newer and npm. It installs dependencies the first time you open a fresh copy.

To start manually, open PowerShell in the project folder.

```powershell
npm.cmd ci
npm.cmd run dev -- --open
```

Tap **Tap to Open Invitation** to begin the piano and reveal the six family photographs. Swipe the frames or use the arrows. Tap the centre photo for a full-size view. Choose **Continue** or scroll down to follow the white fantails and see the illustrations. Scroll back to return to an earlier scene. The menu in the top left jumps to any chapter, and the speaker mutes both the music and the effects.

The last scene shows directions, the option to add the wedding to Google Calendar, and a thank-you from Vivek and Ayushi. Guests can browse without entering any personal details. The site saves no guest responses.

## Wedding programme

| Date in January 2027 | Occasion | Details |
| --- | --- | --- |
| Saturday 16 | Mandap Pujan | |
| Sunday 17 | Bijora & Haldi | |
| Sunday 17 | Sangeet | |
| Monday 18 | Baraat | Leaves Anjora at 1:00 PM |
| Monday 18 | Wedding | 7:30 PM IST at Dream Garden Lawn, Gondia Road, Tiroda |

The programme follows the Rahangdale family card. The earlier ceremonies show dates only. The Google Calendar link reserves one hour from the muhurat as a convenient default. The family has not specified a finish time.

## Personalise the site

- **src/data/weddingConfig.js** contains names, date, [venue link](https://share.google/d6PWaJDFVp5wTpKTg), event headings in English and Hindi, filenames and captions. Use YYYY-MM-DD for days and retain the +05:30 offset for the wedding time.
- **src/components/Story.jsx** contains the family introduction. Edit the promise, invitation text and farewell in **src/components/Details.jsx**.
- **public/photos/** holds two sizes of each photograph. For example, together.webp opens full size and together-sm.webp is shown in the wheel. The position field controls the frame crop.
- **public/art/** holds the two swan lake backgrounds, the valley, the pair of flying pigeons, and the six full-screen illustrations. The pigeon file is transparent with one pose per half. Keep that arrangement when replacing the file.
- **public/audio/piano-theme.mp3** is a 73-second looping piano arrangement of *Main Agar Kahoon*. To change it, replace the MP3 and update the version in wedding.music. The four short synthesized effects live in **public/sfx/**.
- **src/director.js** connects scroll position to the painted scenes, foreground flowers, titles and camera movement. **src/world.js** draws the Three.js birds, petals, lights, beads and bells. **src/components/Landscape.jsx** manages the scroll and lightweight fallback. Turn on reduced motion in your device settings for still scenes. **src/styles.css** and **src/journey.css** control the layout.

File paths in the configuration start with / and omit public. Keep the spelling and capitalization exact.

## Build and preview

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --open
```

Rebuild after changing content or assets. The ZIP includes a ready-to-serve **dist** folder. Serve this directory over HTTP at the root of a site. For a future Vercel deployment, choose Vite, build with npm run build and use dist as the output. The invitation is local until published. Check access to the family photos and permission to share the music before publishing.

## Credits

The piano cover of *Main Agar Kahoon* from *Om Shanti Om* was arranged for this invitation. Music by Vishal–Shekhar. The arrangement draws on [Jarzee’s melody reference](https://jarzee.in/piano-notes/om-shanti-om/main-agar-kahoon) and [ChordZone’s harmony reference](https://www.chordzone.org/2020/07/main-agar-kahoon-om-shanti-om-chords-for-guitar-and-piano.html). It uses [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) samples by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The samples were resampled, sequenced, mixed with room echoes and encoded as MP3. No film recording is included.

The family supplied the six photographs and four illustrations. See **ARTWORK.md** for details of the additional artwork. Font and software acknowledgements are in **public/licenses/**.
