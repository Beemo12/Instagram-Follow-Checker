/**
 * Made-up example data in the same format as Instagram's export,
 * so people can try the app without downloading their own data.
 */
(function (root) {
  "use strict";

  const entry = (username) => ({
    title: "",
    media_list_data: [],
    string_list_data: [
      { href: `https://www.instagram.com/${username}`, value: username, timestamp: 1700000000 },
    ],
  });

  const followers = [
    "pixel.panda", "sunny_side_up", "codewithmila", "late.night.ramen", "skate.daily",
    "the_plant_guy", "mopedmax", "nina.draws", "bluehourphotos", "gamer_gijs",
  ];

  const following = [
    "pixel.panda", "sunny_side_up", "codewithmila", "late.night.ramen", "skate.daily",
    "the_plant_guy", "mopedmax", "streetfood.nl", "big.brand.official", "travel_with_tom",
    "memes4days", "famous_footballer",
  ];

  const removed = ["random.shop.deals", "crypto_guru_2025", "fitness.fake.tips"];

  root.SAMPLE_DATA = {
    followers: JSON.stringify(followers.map(entry)),
    following: JSON.stringify({ relationships_following: following.map(entry) }),
    removedSuggestions: JSON.stringify({ relationships_dismissed_suggested_users: removed.map(entry) }),
  };
})(globalThis);
