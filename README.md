# CoderU City Quest

A desktop 3D puzzle hunt. Choose Nova or Axel, then collect 9 pieces on Easy, 16 on Medium or 25 on Hard. Each difficulty includes 10 pictures with randomized hiding spots.

## Updating the existing game

This package is a complete static site. Extract the ZIP and select every file alongside `index.html`, including the JavaScript modules, images, fonts, music and license notices. Upload the files together at the top level of the existing [CityQuest repository](https://github.com/coderuclass/CityQuest). Keep the filenames and capitalization intact. Commit them together to the branch used for the published game.

Once the deployment finishes, open [CoderU City Quest](https://coderuclass.github.io/CityQuest/) in a fresh browser tab. Start a hunt and approach a resident to see the new 3D characters. The separate character viewer is optional and can run locally.

## Character rendering

The game generates 18 NPC designs for pedestrians, shop staff and customers. Their faces use 3D profiles, curved eye surfaces, animated lids, modeled lips and sculpted hair. The game switches to a lighter mesh at a distance. The body animation, clothing and expressions run locally. The character models are embedded in `rig.js`. Puzzle artwork is included in `collection.js`.
## Other hosting and local testing

Any static web host that serves HTML and JavaScript modules can serve this folder. Use the directory containing `index.html` as the site root. No build command, database or API key is needed. The fonts, music, illustrations and 3D engine are included.

For local testing with Node.js installed, open a terminal in the extracted folder and run `npx --yes serve .`. Open the local address it prints. Opening the HTML file directly from disk can prevent the browser from loading JavaScript modules.

## Play

Use WASD or the arrow keys to move. Drag to look around, use Q and R to turn and C to recenter. Shift sprints and Space jumps. Press E to interact, search, or enter a vehicle. Use M for the map, P for the puzzle and Esc to pause.

The game stores personal bests and recent hunt history in the browser. These do not transfer between devices or from another web address. Keep the bundled font and Three.js license files with the game.

© CoderU Education Technology LLP
