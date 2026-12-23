# Vivek & Ayushi | Wedding invitation

## Open the invitation

On Windows, extract the ZIP and double-click **Open Invitation.cmd** in the project folder. Leave the terminal open while previewing the site. Press Ctrl+C there to stop it. The launcher uses Node.js 22.12 or newer and npm. It installs dependencies the first time you open a fresh copy.

To start manually, open PowerShell in the project folder.

```powershell
npm.cmd ci
npm.cmd run dev -- --open
```

Scroll straight from the cover to explore the invitation. The piano tries to start on the first scroll, swipe, tap or keypress. If your browser requires a tap for sound, tap anywhere. The music button mutes both the piano and the click effects.

Use the arrows below the illustrations to move one chapter at a time. Longer scenes get a little more time. You can scroll again mid-transition to take over or choose a chapter from the top-left menu.

The six photographs advance every 4.5 seconds while the gallery is in view. Swipe, drag or use the keyboard arrow keys to browse. Hold a photo to pause, or tap the centre photo to open it full size. Reduced motion turns off automatic rotation. Scroll down to follow the white fantails and see the illustrations, or scroll back to return to an earlier scene.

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

- **src/data/weddingConfig.js** contains names, date, [venue link](https://www.google.com/maps/place/Dream+Garden,+Khairbodi,+Maharashtra+441911/data=!4m2!3m1!1s0x3a2b051f694e82e9:0xe5f3ff8984ba16ad), event headings in English and Hindi, filenames and captions. Use YYYY-MM-DD for days and retain the +05:30 offset for the wedding time.
- **src/components/Story.jsx** contains the family introduction. Edit the promise, invitation text and farewell in **src/components/Details.jsx**.
- **public/photos/** holds two sizes of each photograph. For example, together.webp opens full size and together-sm.webp is shown in the wheel. The position field controls the frame crop.
- **public/art/** holds the two swan lake backgrounds, the valley, the pair of flying pigeons, and the six full-screen illustrations. The pigeon file is transparent with one pose per half. Keep that arrangement when replacing the file.
- **public/audio/piano-theme.mp3** plays on a loop as the background track. If you replace the file, update the version in wedding.backgroundMusic. Buttons use **public/sfx/button-tap.mp3**.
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

The background piano track was supplied by the family.

The family supplied the six photographs and four illustrations. See **ARTWORK.md** for details of the additional artwork. Font and software acknowledgements are in **public/licenses/**.
