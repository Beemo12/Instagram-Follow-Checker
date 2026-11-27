# Who Doesn't Follow You Back

A small web app that shows which Instagram accounts don't follow you back, using Instagram's own data export. No login, no password, and your files never leave your browser.

**[Try it live](https://beemo12.github.io/Instagram-Follow-Checker/)**, and click "Or try it with example data" to see it in action without your own files.

<img width="812" height="877" alt="github repo instagram" src="https://github.com/user-attachments/assets/60943371-d849-4ef4-a682-3df845da15e1" /> 

## Features

- Compare your followers and following lists
- See who doesn't follow you back, and who you don't follow back
- Optional: browse your synced contacts and removed suggestions
- Search the lists, copy them, and click a name to open the profile
- Example data to try it out instantly
- Works on phone and desktop, with light and dark mode
- 100% private: everything runs locally in the browser

## How to use it

1. In the Instagram app go to **Settings → Accounts Center → Your information and permissions → Export your information**.
2. Export **Followers and following** in **JSON** format, with the range set to **All time**.
3. Download and unzip the export. The files are in `connections/followers_and_following`.
4. Open the app and add `followers_1.json` (and any other followers files) and `following.json`.
5. Click **Show results**.

## Project structure

```
├── index.html            Page layout
├── css/style.css         Styling, including dark mode
├── js/parse.js           Reads and compares the Instagram data (no browser code, so it's testable)
├── js/app.js             Page logic: file pickers, tabs, search and copy
├── js/sample-data.js     Made-up example data
└── tests/parse.test.js   Unit tests for parse.js
```

I kept the parsing logic separate from the page code, so the important part can be tested on its own.

## Built with

- HTML, CSS and plain JavaScript (no frameworks, no build step)
- The browser's File API to read the JSON files locally
- Node's built-in test runner for the unit tests

## Run it locally

Download the project and open `index.html` in your browser.

To run the tests (needs [Node.js](https://nodejs.org) 18 or newer):

```
npm test
```

## What I learned

- Reading and parsing user files in the browser without uploading them anywhere
- Working with real-world JSON data that comes in more than one format
- Splitting code into separate files and keeping logic apart from the UI
- Writing unit tests
- Building a responsive layout that supports dark mode
