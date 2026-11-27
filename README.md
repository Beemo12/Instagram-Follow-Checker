# Who Doesn't Follow You Back

A small web app that shows which Instagram accounts don't follow you back, using Instagram's own data export. No login, no password, and your files never leave your browser.

**[Try it live](https://beemo12.github.io/instagram-follow-checker/)**

<img width="812" height="877" alt="github repo instagram" src="https://github.com/user-attachments/assets/60943371-d849-4ef4-a682-3df845da15e1" />

## Features

- Compare your followers and following lists
- See who doesn't follow you back, and who you don't follow back
- Optional: browse your synced contacts and removed suggestions
- Search the lists, copy them, and click a name to open the profile
- Works on phone and desktop, with light and dark mode
- 100% private: everything runs locally in the browser

## How to use it

1. In the Instagram app go to **Settings → Accounts Center → Your information and permissions → Export your information**.
2. Export **Followers and following** in **JSON** format, with the range set to **All time**.
3. Download and unzip the export. The files are in `connections/followers_and_following`.
4. Open the app and add `followers_1.json` (and any other followers files) and `following.json`.
5. Click **Show results**.

## Built with

- HTML, CSS and plain JavaScript (no frameworks, no build step)
- The browser's File API to read the JSON files locally

## Run it locally

Download `index.html` and open it in your browser. That's it.

## What I learned

- Reading and parsing user files in the browser without uploading them anywhere
- Working with real-world JSON data that is split over several files
- Building a responsive layout that supports dark mode
