# CoderU City Quest

A 3D robot puzzle hunt for desktop browsers. Each new hunt moves the hiding spots. Choose Nova or Axel, then collect 9 pieces on Easy, 16 on Medium or 25 on Hard.

## Publish on GitHub Pages

1. Extract the ZIP. Find the folder that contains `index.html`, `quest.js` and the `pictures` folder.
2. Sign in at [GitHub](https://github.com/new) and create an empty repository named `coderu-city-quest`. On the free plan, use a public repository only if you are comfortable sharing the game code, images and audio publicly.
3. In the new repository, select **uploading an existing file**. For an initialized repository use **Add file → Upload files**.
4. Drag the extracted contents into the upload area, including the entire `pictures` folder. Do not upload the ZIP or its enclosing folder. Choose **Commit changes**. Check that `index.html` appears at the top level and that `pictures` contains four WebP files.
5. Go to **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose **main** and **/ (root)**, then **Save**. If you named your default branch differently, choose that branch.
6. Once deployment finishes, use **Visit site** in Pages settings. The usual address is `https://YOUR-USERNAME.github.io/coderu-city-quest/`. Replace YOUR-USERNAME with your GitHub username or organization name. Test the link in a private browser window before sharing it.

[GitHub file uploads](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Other hosting and local testing

Any static web host that serves HTML and JavaScript modules can serve this folder. Use the directory containing `index.html` as the site root. No build command, database or API key is needed. The fonts, music, illustrations and 3D engine are included.

For local testing with Node.js installed, open a terminal in the extracted folder and run `npx --yes serve .`. Open the local address it prints. Opening the HTML file directly from disk can prevent the browser from loading JavaScript modules.

## Play

Use WASD or the arrow keys to move. Drag to look around, use Q and R to turn and C to recenter. Shift sprints and Space jumps. Press E to interact, search, or enter a vehicle. Use M for the map, P for the puzzle and Esc to pause.

The game stores personal bests and recent hunt history in the browser. These do not transfer between devices or from another web address. Keep the bundled font and Three.js license files with the game.

© CoderU Education Technology LLP
