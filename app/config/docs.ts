export type Fact = { label: string; values: string[] };

export type Block = string | string[];

export type Picture =
  | "phones"
  | "bp"
  | "olive"
  | "reef"
  | "water"
  | "wake"
  | "crosswind"
  | "scarab"
  | "review"
  | "form"
  | "event"
  | "polish"
  | "pikcii-app"
  | "pikcii-turn"
  | "pikcii-looks"
  | "pikcii-cut"
  | "pikcii-mark"
  | "pikcii-load"
  | "pikcii-icon";

export type DocSection = { title: string; body: Block[]; picture?: Picture };

export type Chapter = {
  slug: string;
  also?: string[];
  title: string;
  group: string;
  line: string;
  summary?: string;
  picture?: Picture;
  tile?: boolean;
  facts?: Fact[];
  body?: Block[];
  outline?: boolean;
  sections?: DocSection[];
};

export type Logo = "face";

export type ProjectDoc = {
  line?: string;
  logo?: Logo;
  website?: string;
  about?: Block[];
  facts?: Fact[];
  picture?: Picture;
  chapters?: Chapter[];
};

export const docs: Record<string, ProjectDoc> = {
  "under-25": {
    line: "A youth and creator platform.",
    about: ["I worked on two sides of it: the mobile app its members use, and the web dashboard the team runs it from."],
    facts: [
      {
        label: "Platforms",
        values: ["Mobile app", "Web dashboard"],
      },
      {
        label: "Dashboard built with",
        values: ["React", "Vite", "Tailwind"],
      },
      {
        label: "Features",
        values: ["5 on mobile", "4 on the web"],
      },
    ],
    picture: "phones",
    chapters: [
      {
        slug: "chat-package",
        title: "Chat Package",
        group: "Mobile app",
        line: "DMs, groups and threads, with replies, reactions, voice and shared cards.",
        picture: "phones",
        facts: [
          {
            label: "Platform",
            values: ["Mobile app"],
          },
          {
            label: "Flows",
            values: ["Direct messages", "Groups", "Threads"],
          },
          {
            label: "Gestures",
            values: ["Long press", "Swipe"],
          },
        ],
        outline: true,
        sections: [
          {
            title: "Messages",
            body: [["Replies, forwards and mentions", "Edit and delete", "Voice messages", "Filtering"]],
          },
          {
            title: "Sharing",
            body: ["Media and files, plus cards for events, missions, polls, profiles and spaces."],
          },
          {
            title: "Groups",
            body: ["Group mentions and segregation."],
          },
          {
            title: "Gestures",
            body: ["Reactions and menu actions on long press, and swipe on a message."],
          },
        ],
      },
      {
        slug: "kyc-verification",
        title: "KYC Verification",
        group: "Mobile app",
        line: "Verifying members and adding their UPI.",
        facts: [
          {
            label: "Platform",
            values: ["Mobile app"],
          },
          {
            label: "Flows",
            values: ["Verification", "Adding UPI"],
          },
        ],
        outline: true,
        sections: [
          {
            title: "Flows",
            body: [["The user flow", "Adding a UPI ID", "Verification"]],
          },
        ],
      },
      {
        slug: "rewards",
        title: "Rewards",
        group: "Mobile app",
        line: "The rewards section and its tab animations.",
        facts: [
          {
            label: "Platform",
            values: ["Mobile app"],
          },
          {
            label: "Focus",
            values: ["User flow", "Tab animations"],
          },
        ],
        outline: true,
        sections: [
          {
            title: "Flows",
            body: [["The user flow", "Tab animations"]],
          },
        ],
      },
      {
        slug: "space-moderation",
        also: ["content-moderation"],
        title: "Moderation",
        group: "Mobile app",
        line: "Reporting members, and tools for the moderators who review them.",
        facts: [
          {
            label: "Platform",
            values: ["Mobile app"],
          },
          {
            label: "For",
            values: ["Members", "Moderators"],
          },
        ],
        outline: true,
        sections: [
          {
            title: "Members",
            body: ["Report someone from a bottom sheet."],
          },
          {
            title: "Moderators",
            body: [["A list of reported users", "Moderator verification", "Re-applying"]],
          },
        ],
      },
      {
        slug: "global-search",
        title: "Global Search",
        group: "Mobile app",
        line: "One search, with the results grouped.",
        facts: [
          {
            label: "Platform",
            values: ["Mobile app"],
          },
          {
            label: "Focus",
            values: ["Grouped results"],
          },
        ],
        outline: true,
        sections: [
          {
            title: "The idea",
            body: ["Grouping results so one search covers everything."],
          },
        ],
      },
      {
        slug: "submission-review",
        title: "Submission review",
        group: "Dashboard",
        line: "Who sent it, when, and where we stand.",
        summary: "I made the review screen answer three questions at a glance: who sent this, when, and how is the opportunity doing.",
        picture: "review",
        facts: [
          {
            label: "Timeline",
            values: ["17 to 23 Aug 2024"],
          },
          {
            label: "Platform",
            values: ["Web dashboard"],
          },
          {
            label: "My part",
            values: ["Reviewer details", "Pending state", "Live counts"],
          },
        ],
        sections: [
          {
            title: "The problem",
            body: [
              "Reviewers could see a submission, but not who sent it, when, or how the opportunity was doing overall. There was no clear pending state, and the counts came from old data.",
            ],
          },
          {
            title: "Who and when",
            body: [
              "The screen now shows the full name, username, time of submission, total earned and a status block, with Pending as its own state.",
            ],
          },
          {
            title: "Live counts",
            body: [
              "Signed up, Submitted, Approved and Participated load fresh each time the page opens.",
              ["An empty count reads 0 instead of two dashes", "Long usernames are cut neatly, so rows stay aligned"],
            ],
          },
          {
            title: "How the screen works",
            body: [
              [
                "Images, links and text each get their own view",
                "Arrow keys move between submissions, and A approves",
                "You can't approve more people than the opportunity allows",
              ],
            ],
          },
          {
            title: "Why it matters",
            body: ["Staff use this screen all day and it decides who gets rewarded, so clear and correct counts matter more than looks."],
          },
          {
            title: "What I'd improve",
            body: ["Give the counts their own loading and error state, so a failed load never looks like a real zero."],
          },
        ],
      },
      {
        slug: "form-validation",
        title: "Form validation",
        group: "Dashboard",
        line: "Telling people which field is wrong.",
        summary: "One small, repeatable pattern that tells staff exactly what is missing before they publish.",
        picture: "form",
        facts: [
          {
            label: "Timeline",
            values: ["8 to 12 Aug 2024"],
          },
          {
            label: "Platform",
            values: ["Web dashboard"],
          },
          {
            label: "Used in",
            values: ["Missions", "Giveaways", "Jobs"],
          },
        ],
        sections: [
          {
            title: "The problem",
            body: ["You could press Publish with empty fields. The page failed quietly, and staff didn't know which field was wrong."],
          },
          {
            title: "The pattern",
            body: [
              [
                "One list holds the names of the fields that need attention",
                "Each required field is checked when you publish",
                "One shared message sits under any field on that list",
              ],
            ],
          },
          {
            title: "Why this design",
            body: [
              "A list of names works the same way for every field, and one shared message keeps the wording and look identical everywhere.",
            ],
          },
          {
            title: "Evaluation type",
            body: ["In the same week I added a choice between manual and immediate evaluation, and an option for resubmissions."],
          },
          {
            title: "What I'd improve",
            body: ["Build the list fresh on every check, and check formats too, such as links and end dates."],
          },
        ],
      },
      {
        slug: "event-preview",
        title: "Event preview",
        group: "Dashboard",
        line: "From a mock-up to real shows and tickets.",
        summary: "I turned a static design into a live preview of the real event, with sensible empty states.",
        picture: "event",
        facts: [
          {
            label: "Timeline",
            values: ["12 to 27 Sep 2024"],
          },
          {
            label: "Platform",
            values: ["Web dashboard"],
          },
          {
            label: "My part",
            values: ["Live shows", "Tickets", "Empty states"],
          },
        ],
        sections: [
          {
            title: "The problem",
            body: ["The preview and the event cards showed fixed sample text. Nothing came from the real event."],
          },
          {
            title: "Shows",
            body: ["Every show appears with its name and its start and end time. Selecting one highlights it."],
          },
          {
            title: "Tickets",
            body: ["Each show lists its ticket options with the name, the price and how many people a ticket covers."],
          },
          {
            title: "When there is nothing",
            body: ["No shows, no tickets and no coupons each get their own message instead of a blank space."],
          },
          {
            title: "What I'd improve",
            body: ["Show tickets sold against the total, not only the number sold."],
          },
        ],
      },
      {
        slug: "ui-polish",
        title: "UI polish",
        group: "Dashboard",
        line: "Loading, empty and everything in between.",
        summary: "Many small fixes that make a product feel finished.",
        picture: "polish",
        facts: [
          {
            label: "Timeline",
            values: ["12 Aug to 16 Sep 2024"],
          },
          {
            label: "Platform",
            values: ["Web dashboard"],
          },
          {
            label: "My part",
            values: ["Loading", "Empty states", "Fixes"],
          },
        ],
        sections: [
          {
            title: "Loading",
            body: ["One lighter animation replaced four older ones, across four pages."],
          },
          {
            title: "Dialogs and lists",
            body: [["Icons and fixes in the add-data dialogs", "Sidebar and search fixes", "Cleaner borders in the attendee table"]],
          },
          {
            title: "The idea behind it",
            body: ["A page that shows something while it loads, says so when it is empty and keeps its borders tidy feels trustworthy."],
          },
        ],
      },
    ],
  },
  "bruised-passports": {
    line: "Curated experiences.",
    picture: "bp",
    chapters: [
      {
        slug: "curated-experiences",
        title: "Curated Experiences",
        group: "Features",
        line: "Not written down yet.",
        facts: [
          {
            label: "Project",
            values: ["Bruised Passports"],
          },
        ],
      },
    ],
  },
  bluestone: {
    line: "Mobile experiences.",
  },
  chronos: {
    line: "A timer with themes.",
  },
  "weather-widget": {
    line: "Weather on the home screen.",
  },
  "rip-tide": {
    line: "A first-person hoverboard racer.",
    about: [
      "Riders race hoverboards over open ocean on closed tracks, in a comic-book world of ink lines and violet shadows.",
      "It's still in development, and it runs in the browser.",
    ],
    facts: [
      {
        label: "Built with",
        values: ["Three.js", "TypeScript", "Vite"],
      },
      {
        label: "Track",
        values: ["Midnight Reef"],
      },
      {
        label: "Racers",
        values: ["6"],
      },
    ],
    picture: "olive",
    chapters: [
      {
        slug: "hoverboards",
        title: "Hoverboards",
        group: "The game",
        line: "Four boards, modelled in code. No wheels.",
        summary: "Every board floats, carries guns and pushes itself forward, and every part has to look held on.",
        picture: "olive",
        facts: [
          {
            label: "Timeline",
            values: ["16 to 19 Dec 2026"],
          },
          {
            label: "Boards",
            values: ["Olive-07", "Scarab", "Stingray", "Crosswind"],
          },
          {
            label: "State",
            values: ["Approved", "Not in the race yet"],
          },
        ],
        sections: [
          {
            title: "Olive-07",
            body: [
              "A skateboard shape in worn olive paint, with two guns beside the nose and two thrusters beside the tail. The scratches are short, thin and strongest on the deck.",
            ],
          },
          {
            title: "Crosswind",
            body: ["Ivory and violet, with a narrow waist, a forked tail and two slim pulse cannons under the nose."],
            picture: "crosswind",
          },
          {
            title: "Scarab",
            body: ["A cobalt deck with four floating pieces around it. The two forks at the nose are the guns."],
            picture: "scarab",
          },
          {
            title: "Stingray",
            body: ["A pearl and cream wing with a mechanical tail that moves."],
          },
        ],
      },
      {
        slug: "midnight-reef",
        title: "Midnight Reef",
        group: "The game",
        line: "One 7.65 km lap around the whole map.",
        summary: "The first real track. One closed lap that uses the whole reef instead of the middle of it.",
        picture: "reef",
        facts: [
          {
            label: "Lap",
            values: ["7.65 km"],
          },
          {
            label: "Corners",
            values: ["17", "One hairpin"],
          },
          {
            label: "Longest straight",
            values: ["About 500 m"],
          },
        ],
        sections: [
          {
            title: "Rhythm",
            body: [
              "About 64% of the lap is straight or close to it, so there is room to build speed before each group of corners. The lap never crosses itself.",
            ],
          },
          {
            title: "Tight spots",
            body: ["The narrowest gap leaves 74 m of open water between two islands."],
          },
          {
            title: "Edges",
            body: ["Lit buoys, roped together, mark the open water. Where rocks already form the edge there are none."],
          },
          {
            title: "Still open",
            body: ["The number of laps."],
          },
        ],
      },
      {
        slug: "water-physics",
        title: "Water physics",
        group: "The game",
        line: "How things float, splash and settle.",
        summary: "A lab page for how objects behave where they meet the water, before any of it goes into the race.",
        picture: "water",
        facts: [
          {
            label: "Date",
            values: ["16 Dec 2026"],
          },
          {
            label: "Speed",
            values: ["5 to 15 ms a frame", "Tested on a Mac"],
          },
          {
            label: "State",
            values: ["Approved", "Not in the race yet"],
          },
        ],
        sections: [
          {
            title: "Floating",
            body: ["Objects bob on the swell, tilt, right themselves and settle after a drop. A thrown object knocks a floating one."],
          },
          {
            title: "Wakes",
            body: ["Two walls of foam with darker water between them. They grow with speed."],
            picture: "wake",
          },
          {
            title: "Ripples and spray",
            body: ["Rings spread from drops and impacts, and rock whatever else is floating nearby."],
          },
          {
            title: "Wind",
            body: ["One wind moves the floating objects, the spray and the wake together."],
          },
        ],
      },
    ],
  },
  pikcii: {
    line: "Pictures into text art.",
    logo: "face",
    website: "https://pikcii.pages.dev",
    about: [
      "Pikcii redraws any picture with text characters. Bring in a picture, pick a look, adjust it until it feels right, then copy it or save it.",
      "It runs entirely in the browser, so the picture never leaves your device.",
      [
        "Eight ready-made looks, plus Shuffle",
        "Controls for characters, light, colour and framing",
        "Background removal without AI",
        "Copy as text, or save as TXT or PNG",
      ],
    ],
    facts: [
      {
        label: "Built with",
        values: ["React", "TypeScript", "Canvas"],
      },
      {
        label: "Add a picture",
        values: ["Choose", "Drop", "Paste"],
      },
      {
        label: "Take it with you",
        values: ["Copy", "TXT", "PNG"],
      },
    ],
    picture: "pikcii-app",
    chapters: [
      {
        slug: "picture-to-text",
        title: "Picture to text",
        group: "The app",
        line: "Matching shapes, not only brightness.",
        summary: "The picture is cut into small cells, and each cell becomes the character that looks most like it.",
        body: [
          [
            "Where there is an edge, the closest shape wins, which keeps outlines sharp",
            "Where it is flat, the closest brightness wins, which keeps shading smooth",
          ],
        ],
        picture: "pikcii-turn",
      },
      {
        slug: "looks",
        title: "Looks",
        group: "The app",
        line: "Eight styles, one press each.",
        summary:
          "A look sets the paper, the ink and the characters in one press: Paper, Classic, Terminal, Full colour, Blocks, Binary, Sketch and Dusk. Shuffle mixes a new one.",
        picture: "pikcii-looks",
      },
      {
        slug: "controls",
        title: "Controls",
        group: "The app",
        line: "Everything behind a look, by hand.",
        summary: "Every setting behind a look can be changed by hand, and the picture updates as you go.",
        body: [
          [
            "Characters: detail, edge detail, line spacing, character set and shading",
            "Light: brightness, contrast, midtones, sharpness, auto levels and invert",
            "Colour: dark or light paper, with plain, picture or duotone ink",
            "Frame: remove background, rotate, mirror and PNG size",
          ],
        ],
      },
      {
        slug: "remove-background",
        title: "Remove background",
        group: "The app",
        line: "Finding the subject without AI.",
        summary:
          "One switch keeps the subject and clears the rest. It learns the colours of both sides, then cuts along the strongest edges between them, with no AI model to download.",
        body: ["Cut strength decides how much goes. Busy scenes, and subjects that share colours with their background, are the hard ones."],
        picture: "pikcii-cut",
      },
      {
        slug: "copy-and-save",
        title: "Copy and save",
        group: "The app",
        line: "Text, TXT or PNG.",
        summary: "Copy the result as plain text, or save it as a TXT file or a PNG. A PNG can be up to three times larger, with a transparent background.",
      },
      {
        slug: "logo",
        also: ["logo-and-loader"],
        title: "Logo",
        group: "Design",
        line: "A wink you can type.",
        picture: "pikcii-mark",
        tile: true,
      },
      {
        slug: "loader",
        title: "Loader",
        group: "Design",
        line: "The same face, waiting with you.",
        picture: "pikcii-load",
        tile: true,
      },
      {
        slug: "icon",
        title: "Icon",
        group: "Design",
        line: "The face on its own.",
        picture: "pikcii-icon",
        tile: true,
      },
    ],
  },
  particles: {
    line: "Ink that moves to your music.",
    about: ["A particle field that listens to whatever is playing and drifts like ink. The plan is to ship it as a browser extension."],
    facts: [
      {
        label: "Built with",
        values: ["WebGL2", "GLSL", "Web Audio"],
      },
      {
        label: "State",
        values: ["Prototype"],
      },
    ],
  },
};
