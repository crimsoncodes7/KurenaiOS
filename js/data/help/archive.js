/* Kurenai OS — js/data/help/archive.js · the guide's words, 5 of 5: files,
   handwriting and looking after your data. The rules are in start.js. */
(function () {
  "use strict";
  var H = window.KOS_HELP;

  H.add({ id: "files-handwriting", title: "Files & handwriting", mark: "紙", entries: [
    { title: "Files", was: ["share-to-kurenaios", "scan-pages"], views: ["files"],
      lead: "Every file you have added, wherever you added it, in one list.",
      points: [
        "Add, drop, paste or scan. “Scan pages” straightens photos and makes one PDF.",
        "Search finds names and the words inside PDFs. A scan has no words to find.",
        "The same file is stored once. Its menu links it to more topics, work or exams.",
        "On a phone or computer with the app installed, you can often share a file straight to it."
      ],
      open: ["Open Files", "files"],
      pic: { id: "files", view: "files", alt: "The Files page: search, filters by subject and kind, and the files as a grid.",
        marks: [["[data-ui~='files.scan']", "Scan with the camera."], ["[data-ui~='files.add']", "Add files."], ["[data-ui~='files.bar']", "Search and filter."], ["[data-ui~='files.list']", "Your files, newest first."]] } },
    { title: "Reading and writing on a file", was: ["the-file-viewer", "notes-pinned-to-a-page", "clip-to-notes-and-redo-items", "ask-kurenai-about-this-page"],
      lead: "Every file opens in the same viewer. Write on it with a pen, a finger or a mouse; the original is never changed.",
      points: [
        "Pin a note to a spot on the page, and find it again from the side panel.",
        "Clip part of a page into a topic's Handwritten tab.",
        "Download and Share include your writing, unless you turn that off.",
        "“Ask Kurenai about this page” shows the text it will send before sending it."
      ] },
    { title: "Pen and ink", views: ["pen"],
      lead: "How the pen behaves on this device.",
      points: [
        "Choose whether a finger draws or scrolls, and whether the tools float.",
        "Kurenai reads your handwriting only if you turn it on here, and then only when you ask.",
        "Writing is never paid or scored. It is yours, and it syncs with your account."
      ],
      open: ["Open Pen and ink", "pen"],
      pic: { id: "pen", view: "pen", alt: "Pen and ink: what this device saw of your pen, finger drawing, floating tools, reading handwriting and ink sync.",
        marks: [["[data-ui~='pen.finger']", "Draw with a finger."], ["[data-ui~='pen.ai-read']", "Let Kurenai read it when asked."], ["[data-ui~='pen.sync']", "Your ink on other devices."]] } }
  ] });

  H.add({ id: "data-housekeeping", title: "Data & housekeeping", mark: "蔵", entries: [
    { title: "Backup and restore", was: ["backup-restore", "autosave"], views: ["data"],
      lead: "Changes save by themselves. A backup is one file with everything in it, and the best protection you have.",
      points: [
        "Export now and then, and keep the file somewhere else.",
        "A restore replaces what is here, but never a part the backup could not read. The app keeps a copy from before it.",
        "Passwords, keys and your past papers are left out. Connect your accounts again afterwards."
      ],
      open: ["Open Data & Backup", "data"],
      pic: { id: "data", view: "data", alt: "Data and backup: export, restore and check a backup, with cloud sync beside it.",
        marks: [["[data-ui~='archive.keep']", "Make a backup, or bring one back."], ["[data-ui~='archive.cloud-card']", "Cloud sync."]] } },
    { title: "Cloud sync", lead: "Sign in to have the same account on every device. The app works fully without it.",
      points: [
        "Changes on one device reach the others in seconds. Two devices' work is merged, not overwritten.",
        "Files up to 25 MB go with it. Past papers stay where you added them unless you say otherwise.",
        "Your account, at the end of the top bar, shows how it stands: synced, waiting, offline or a problem you can retry. A phone has a dot in its header.",
        "It is not a backup. Something deleted on one device is deleted on all."
      ],
      open: ["Open Data & Backup", "data"] },
    { title: "Google and Todoist", was: ["connections"], views: ["connections"],
      lead: "Keep the Calendar in step with Google Calendar, and Reminders with Google Tasks or Todoist.",
      points: [
        "It needs cloud sync. You sign in with them, and the app never sees your password.",
        "Events go both ways with your main Google calendar. Deadlines and exams go one way, to a calendar of their own.",
        "Link one list to one project. Disconnect whenever you like."
      ],
      open: ["Open Connections", "connections"],
      pic: { id: "connections", view: "connections", alt: "Connections: Google and Todoist with their connect buttons, and which lists are linked.",
        marks: [["[data-ui~='cx.google']", "Calendar and Tasks."], ["[data-ui~='cx.todoist']", "Todoist."], ["[data-ui~='cx.lists']", "Which list goes where."]] } },
    { title: "Storage", views: ["storage"],
      lead: "How much this device holds, what is safe in your cloud and what can go.",
      points: ["Free up space removes the copy here of a file that is safe in the cloud. It comes back when you open it.", "Ask the browser to keep your data, so it is not cleared when space runs low."],
      open: ["Open Storage", "storage"],
      pic: { id: "storage", view: "storage", alt: "Storage: what this device keeps, how full the study record is, each store's size and room to free.",
        marks: [["[data-ui~='storage.device']", "What this device keeps."], ["[data-ui~='storage.persist']", "Ask for it to be kept."], ["[data-ui~='storage.free']", "Make room."]] } },
    { title: "Installing and updating", was: ["install-as-an-app-pwa"],
      lead: "KurenaiOS can be installed from your browser's menu. It then opens like any app, and works offline.",
      points: [
        "On an iPhone or iPad: Share, then Add to Home Screen.",
        "A new version downloads quietly and asks before it switches. Nothing changes in the middle of your work.",
        "Browsers can clear a site's data when space is short, so keep a backup or sign in to cloud sync."
      ] },
    { title: "This guide", views: ["help"],
      lead: "Search it, or pick a section. What's new lists every release in plain words.",
      points: ["After an update, a short note says what changed. It shows once on each device.", "Pictures show the Sample account. Press one to see it larger."],
      open: ["See what's new", "help", "changelog"] }
  ] });
})();
