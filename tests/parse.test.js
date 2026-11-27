// Run with: npm test   (or: node --test)
const { test } = require("node:test");
const assert = require("node:assert");
const { parseUsernames, parseContacts, compareFollowers } = require("../js/parse.js");

const entry = (username) => ({ string_list_data: [{ value: username }] });

test("reads usernames from a plain array (followers file)", () => {
  const json = JSON.stringify([entry("anna"), entry("bob")]);
  assert.deepStrictEqual(parseUsernames(json), ["anna", "bob"]);
});

test("reads usernames from an object (following file)", () => {
  const json = JSON.stringify({ relationships_following: [entry("anna")] });
  assert.deepStrictEqual(parseUsernames(json), ["anna"]);
});

test("falls back to the title field used by newer exports", () => {
  const json = JSON.stringify([{ title: "carla", string_list_data: [{}] }]);
  assert.deepStrictEqual(parseUsernames(json), ["carla"]);
});

test("finds who doesn't follow back, ignoring case and duplicates", () => {
  const result = compareFollowers(["Anna", "bob", "bob"], ["anna", "dave", "carla"]);
  assert.deepStrictEqual(result.notFollowingBack, ["carla", "dave"]);
  assert.deepStrictEqual(result.youDontFollowBack, ["bob"]);
  assert.strictEqual(result.followerCount, 2);
  assert.strictEqual(result.followingCount, 3);
});

test("reads synced contacts and sorts them by name", () => {
  const json = JSON.stringify({
    contacts_contact_info: [
      { string_map_data: { "First Name": { value: "Zoe" }, "Contact Information": { value: "0612345678" } } },
      { string_map_data: { "First Name": { value: "Adam" }, "Last Name": { value: "Smit" } } },
    ],
  });
  assert.deepStrictEqual(parseContacts(json), [
    { name: "Adam Smit", info: "" },
    { name: "Zoe", info: "0612345678" },
  ]);
});
