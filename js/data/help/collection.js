/* Kurenai OS — js/data/help/collection.js · the guide's words, 4 of 5: the
   Collection. The rules are in start.js. */
(function () {
  "use strict";
  var H = window.KOS_HELP;

  H.add({ id: "the-collection", title: "The Collection", mark: "蒐", was: ["the-collection-matrix"], entries: [
    { title: "Overview", was: ["collection-matrix", "governor-boundary"], views: ["matrix"],
      lead: "Everything you are watching, reading and playing, with what airs next and how your lists add up.",
      points: ["Logging something pays a little and feeds the rest streak. It never changes HP.", "“Analytics” has the charts."],
      open: ["Open the Collection", "matrix"],
      pic: { id: "collection", view: "matrix", alt: "The Collection overview: figures for the four vaults and the titles in progress as covers.",
        marks: [["[data-ui~='coll.figures']", "Your four vaults."], ["[data-ui~='coll.now-card']", "What you have on the go."], ["[data-ui~='coll.now-plus']", "One more episode, chapter or hour."]] } },
    { title: "Anime", was: ["anime-vault", "seasonal-watching-3f"], views: ["anime", "seasonal"],
      lead: "Your AniList anime list, kept in step both ways.",
      points: [
        "Press a title to edit it, or the plus on its cover for one more episode.",
        "Filter by status, list, genre or tag.",
        "Seasonal shows one season at a time, with countdowns for what is airing.",
        "Titles are added and removed on AniList. Your notes, lists and pictures here are your own."
      ],
      open: ["Open Anime", "anime"],
      pic: { id: "anime", view: "anime", alt: "The Anime vault: the featured title, filters at the side and the list as covers.",
        marks: [["[data-ui~='vault.hero']", "Your featured title. You choose it."], ["[data-ui~='vault.filter-rail']", "Filters and your own lists."], ["[data-ui~='vault.search']", "Search this vault."], ["[data-ui~='vault.card']", "Press a title to edit it."]] } },
    { title: "Books and manga", was: ["books-vault", "bookshelf-mangaka"], views: ["books", "mangaka"],
      lead: "Two shelves on one record: what you have read, and the volumes you own.",
      points: [
        "Reading follows AniList. The physical shelf is yours, and no sync can touch it.",
        "Add a whole box set at once, then give a volume its price, condition and cover.",
        "Mangaka groups everything by who made it.",
        "A book that is not on AniList can fill itself in from Open Library."
      ],
      open: ["Open Books", "books"] },
    { title: "Visual novels", was: ["visual-novels-vault"], views: ["vn"],
      lead: "Details come from VNDB. Progress is yours to keep, because no one publishes a novel's routes.",
      points: ["Choose what counts: routes cleared, chapters finished or hours played.", "Keep quotes and send one to your Personal deck as a card.", "Content warnings are ones you set yourself."],
      open: ["Open Visual Novels", "vn"] },
    { title: "Games", was: ["games-vault"], views: ["game"],
      lead: "Your games with platform, hours, priority and how far you took each one.",
      points: ["Add many titles at once, or sign in with Steam to fill the gaps.", "Steam only adds what is missing. What you typed stays."],
      open: ["Open Games", "game"] },
    { title: "The Shrine", views: ["shrine"],
      lead: "Your favourites from every vault, ranked by your own scores.",
      points: ["Mark something as a favourite and score it to bring it here.", "Titles with the same score can be put in your order.", "Make a share card of the top of the list."],
      open: ["Open the Shrine", "shrine"],
      pic: { id: "shrine", view: "shrine", alt: "The Shrine: the top title in its hall, the next ranks beside it and the full ranking below.",
        marks: [["[data-ui~='shrine.feature']", "First place."], ["[data-ui~='shrine.rank-card']", "The next in line."], ["[data-ui~='shrine.filters']", "One vault or all of them."], ["[data-ui~='shrine.card-button']", "Make a share card."]] } },
    { title: "Wishlist", was: ["budget-planner"], views: ["wishlist"],
      lead: "What you want next, in order, with a budget.",
      points: ["“Mark purchased” moves it to your shelf and adds the cost to Money.", "The budget is read from Money, so there is one figure to keep.", "A release you are waiting for reminds you on the day."],
      open: ["Open the Wishlist", "wishlist"],
      pic: { id: "wishlist", view: "wishlist", alt: "The Wishlist: the first item, the budget beside it and the queue in order.",
        marks: [["[data-ui~='plan.hero']", "Next to buy."], ["[data-ui~='plan.budget']", "What you have to spend."], ["[data-ui~='plan.list']", "Drag to reorder."], ["[data-ui~='plan.purchase']", "Bought it."]] } },
    { title: "AniList and VNDB", was: ["sync-import", "autonomous-sync", "write-back", "find-new", "anilist-profile", "vndb-profile"], views: ["mediasync", "aniprofile", "vndbprofile"],
      lead: "Connect your accounts once, and your lists stay the same in both places.",
      points: [
        "Lists are fetched every half hour while the app is open, and when you come back to it.",
        "Your changes here are sent within seconds: status, progress and score, nothing else.",
        "Anime and digital books copy AniList exactly. What you remove there goes from here too.",
        "Saving to VNDB needs cloud sync, because VNDB does not accept changes from a web page.",
        "Each account also has a profile page here, to read only."
      ],
      open: ["Open Sync", "mediasync"] }
  ] });
})();
