/**
 * Page logic: reads the chosen files, compares them and shows the results.
 * The parsing itself lives in parse.js.
 */
(function () {
  "use strict";

  const { parseUsernames, parseContacts, uniqueLowercase, compareFollowers } = window.InstagramParser;
  const $ = (id) => document.getElementById(id);

  const inputs = {
    followers: $("followers-input"),
    following: $("following-input"),
    contacts: $("contacts-input"),
    suggestions: $("suggestions-input"),
  };
  const tabs = [...document.querySelectorAll(".tab")];

  const EMPTY_MESSAGES = {
    notFollowingBack: "Everyone you follow follows you back.",
    youDontFollowBack: "You follow back everyone who follows you.",
    contacts: "No synced contacts found in that file.",
    removedSuggestions: "No removed suggestions found in that file.",
  };

  // The lists shown in each tab, and which tab is open.
  let lists = {};
  let currentView = "notFollowingBack";

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  // ---------- Setup form ----------

  function hasFiles(input) {
    return input.files.length > 0;
  }

  function updateForm() {
    const hasMainFiles = hasFiles(inputs.followers) && hasFiles(inputs.following);
    $("show-button").disabled = !(hasMainFiles || hasFiles(inputs.contacts) || hasFiles(inputs.suggestions));

    // Highlight the file pickers that have a file.
    Object.values(inputs).forEach((input) => {
      input.closest(".drop").classList.toggle("ok", hasFiles(input));
    });
  }

  Object.values(inputs).forEach((input) => input.addEventListener("change", updateForm));

  // ---------- Building the results ----------

  /** Turns the raw JSON texts into the lists for each tab. All inputs are optional. */
  function buildResults({ followerTexts = [], followingText, contactsText, suggestionsText }) {
    const results = { lists: {}, stats: null };

    if (followerTexts.length && followingText) {
      const followers = followerTexts.flatMap(parseUsernames);
      const following = parseUsernames(followingText);
      if (!followers.length || !following.length) throw new Error("A followers or following file is empty");

      const comparison = compareFollowers(followers, following);
      results.lists.notFollowingBack = comparison.notFollowingBack;
      results.lists.youDontFollowBack = comparison.youDontFollowBack;
      results.stats = comparison;
    }
    if (contactsText) results.lists.contacts = parseContacts(contactsText);
    if (suggestionsText) results.lists.removedSuggestions = uniqueLowercase(parseUsernames(suggestionsText)).sort();

    return results;
  }

  async function resultsFromFiles() {
    const read = (input) => (hasFiles(input) ? readFile(input.files[0]) : undefined);
    const hasMainFiles = hasFiles(inputs.followers) && hasFiles(inputs.following);

    return buildResults({
      followerTexts: hasMainFiles ? await Promise.all([...inputs.followers.files].map(readFile)) : [],
      followingText: hasMainFiles ? await read(inputs.following) : undefined,
      contactsText: await read(inputs.contacts),
      suggestionsText: await read(inputs.suggestions),
    });
  }

  function resultsFromSample() {
    return buildResults({
      followerTexts: [window.SAMPLE_DATA.followers],
      followingText: window.SAMPLE_DATA.following,
      suggestionsText: window.SAMPLE_DATA.removedSuggestions,
    });
  }

  function showResults(results) {
    lists = results.lists;

    // Stats only make sense when followers and following were compared.
    $("stats").style.display = results.stats ? "flex" : "none";
    if (results.stats) {
      $("follower-count").textContent = results.stats.followerCount;
      $("following-count").textContent = results.stats.followingCount;
      $("not-back-count").textContent = results.stats.notFollowingBack.length;
    }

    // Only show tabs that have data.
    tabs.forEach((tab) => (tab.hidden = !(tab.dataset.view in lists)));
    const firstView = tabs.find((tab) => !tab.hidden).dataset.view;

    $("results").style.display = "block";
    openTab(firstView);
    $("results").scrollIntoView({ behavior: "smooth" });
  }

  async function handle(getResults) {
    $("error").textContent = "";
    try {
      showResults(await getResults());
    } catch (err) {
      console.error(err);
      $("error").textContent = "Couldn't read those files. Check that you exported as JSON and picked the right files.";
    }
  }

  $("show-button").addEventListener("click", () => handle(resultsFromFiles));
  $("sample-button").addEventListener("click", () => handle(resultsFromSample));

  // ---------- Tabs, list and search ----------

  function openTab(view) {
    currentView = view;
    tabs.forEach((tab) => tab.setAttribute("aria-selected", tab.dataset.view === view));
    renderList();
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => openTab(tab.dataset.view)));

  function makeListItem(row) {
    const li = document.createElement("li");

    if (currentView === "contacts") {
      li.className = "contact";
      const name = document.createElement("span");
      name.textContent = row.name;
      li.appendChild(name);
      if (row.info) {
        const info = document.createElement("small");
        info.textContent = row.info;
        li.appendChild(info);
      }
    } else {
      const link = document.createElement("a");
      link.href = `https://www.instagram.com/${encodeURIComponent(row)}/`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `@${row}`;
      li.appendChild(link);
    }
    return li;
  }

  function renderList() {
    const query = $("search").value.trim().toLowerCase();
    const list = $("list");
    const rowText = (row) => (currentView === "contacts" ? `${row.name} ${row.info}` : row);
    const rows = (lists[currentView] || []).filter((row) => rowText(row).toLowerCase().includes(query));

    list.innerHTML = "";

    if (!rows.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = query ? "Nothing matches your search." : EMPTY_MESSAGES[currentView];
      list.appendChild(empty);
      return;
    }
    rows.forEach((row) => list.appendChild(makeListItem(row)));
  }

  $("search").addEventListener("input", renderList);

  // ---------- Copy ----------

  $("copy-button").addEventListener("click", () => {
    const text = (lists[currentView] || [])
      .map((row) => (currentView === "contacts" ? (row.info ? `${row.name} - ${row.info}` : row.name) : `@${row}`))
      .join("\n");

    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      const button = $("copy-button");
      button.textContent = "Copied";
      setTimeout(() => (button.textContent = "Copy list"), 1500);
    }, () => {});
  });
})();
