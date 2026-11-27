/**
 * Functions for reading Instagram's data export.
 *
 * This file has no browser/DOM code, so the same functions can be used
 * on the page and tested with Node (see tests/parse.test.js).
 */
(function (root) {
  "use strict";

  /**
   * Instagram stores lists either as a plain array, or inside an object
   * like { "relationships_following": [...] }. This returns the array either way.
   */
  function getItems(data) {
    if (Array.isArray(data)) return data;
    const key = Object.keys(data).find((k) => Array.isArray(data[k]));
    return key ? data[key] : [];
  }

  /** Reads a followers/following/suggestions file and returns the usernames. */
  function parseUsernames(jsonText) {
    return getItems(JSON.parse(jsonText))
      .map((item) => {
        const entry = item.string_list_data && item.string_list_data[0];
        // Older exports put the username in "value", newer ones in "title".
        return ((entry && entry.value) || item.title || "").trim();
      })
      .filter(Boolean);
  }

  /** Reads synced_contacts.json and returns [{ name, info }], sorted by name. */
  function parseContacts(jsonText) {
    return getItems(JSON.parse(jsonText))
      .map((item) => {
        const fields = item.string_map_data || {};
        const get = (key) => (fields[key] && fields[key].value) || "";

        const name = `${get("First Name")} ${get("Last Name")}`.trim();
        let info = get("Contact Information");

        // No name or contact info: show whatever fields there are.
        if (!name && !info) {
          info = Object.values(fields).map((f) => f.value).filter(Boolean).join(", ");
        }
        return { name: name || info, info: name ? info : "" };
      })
      .filter((contact) => contact.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Lowercases usernames and removes duplicates. */
  function uniqueLowercase(names) {
    return [...new Set(names.map((n) => n.toLowerCase()))];
  }

  /** Compares the two lists and returns counts plus who doesn't follow back. */
  function compareFollowers(followers, following) {
    const followerSet = new Set(uniqueLowercase(followers));
    const followingSet = new Set(uniqueLowercase(following));

    return {
      followerCount: followerSet.size,
      followingCount: followingSet.size,
      notFollowingBack: [...followingSet].filter((n) => !followerSet.has(n)).sort(),
      youDontFollowBack: [...followerSet].filter((n) => !followingSet.has(n)).sort(),
    };
  }

  const InstagramParser = { getItems, parseUsernames, parseContacts, uniqueLowercase, compareFollowers };

  // Works as a normal <script> in the browser and as a module in Node.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = InstagramParser;
  } else {
    root.InstagramParser = InstagramParser;
  }
})(globalThis);
