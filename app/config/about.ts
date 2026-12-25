export type Corner = "tl" | "tr" | "bl" | "br";

export type Photo = {
  src?: string;
  alt: string;
  caption?: string;
  frost?: Corner[];
  ratio: "portrait" | "tall" | "landscape" | "square";
};

export type Experience = {
  title: string;
  subtitle: string;
  years: string;
  details: string[];
  photo: Photo;
};

export type Belief = {
  title: string;
  body: string;
};

export type Track = {
  title: string;
  length: string;
  spotify?: string;
};

export type Album = {
  title: string;
  cover?: string;
  tracks: Track[];
};

export type Book = {
  title: string;
  cover?: string;
};

export type Pick = {
  title: string;
  quote: string;
  poster?: string;
};

export type InfoTarget = { text: string; href: string };

export type InfoPart = string | InfoTarget;

export type CraftName = "code" | "design" | "art";

export type LinePart = string | { craft: CraftName };

export type TangentTab = "mixtape" | "books" | "shows" | "games";

export const about = {
  label: "About",
  hero: {
    tagline: "breathing life into pixels",
    roles: ["developer", "design engineer", "part artist", "overnight gamer"],
    photos: [
      { src: "/about/smile.jpg", alt: "Sahil smiling in a dark henley", ratio: "portrait", frost: ["bl", "tl"] },
      { src: "/about/friends.jpg", alt: "Sahil posing with two friends at night", ratio: "tall", frost: ["br"] },
      { src: "/about/shelf.jpg", alt: "A shelf of anime figures, books and a katana", ratio: "landscape", frost: ["tr", "br"] },
      { src: "/about/selfie.jpg", alt: "Sahil in glasses and a black hoodie at home", ratio: "square", frost: ["bl"] },
    ] satisfies Photo[],
  },
  panel: {
    heading: "I'm Sahil. I design & build products.",
    line: ["I work in ", { craft: "code" }, ", ", { craft: "design" }, " and ", { craft: "art" }, "."] satisfies LinePart[],
    label: "About",
    craftLabel: "What I do",
    crafts: [
      { text: "Dev", href: "/work#dev", items: ["Flutter", "React", "Three.js", "WebGL", "Swift", "Kotlin", "Rust", "GoLang"] },
      { text: "Design", href: "/work#design", items: ["Micro-interactions", "Motions", "Figma", "Illustrator", "Blender"] },
      { text: "Art", href: "/art", items: ["Character art", "Sketches", "Stickers"] },
    ] satisfies (InfoTarget & { items: string[] })[],
  },
  info: {
    label: "Info",
    photos: [
      { src: "/about/setup.jpg", alt: "A laptop and monitor running a game in a dark room", ratio: "landscape", caption: "“night and day”", frost: ["tl"] },
      { src: "/about/mirror.jpg", alt: "Sahil taking a selfie in a round red mirror", ratio: "tall", frost: ["tr", "br"] },
    ] satisfies Photo[],
    paragraphs: [
      ["I'm a developer, designer, and occasional artist based in Bengaluru. I primarily build mobile apps with Flutter."],
      [
        "Currently, I build mobile experiences at ",
        { text: "BlueStone", href: "/work#bluestone" },
        ". Outside of work, I spend time tinkering with this website and making ",
        { text: "games", href: "/work#rip-tide" },
        ".",
      ],
      [
        "Previously, I worked with ",
        { text: "Under25", href: "/work#under-25" },
        " ,and ",
        { text: "Bruised Passports", href: "/work#bruised-passports" },
        ".",
      ],
      ["I'm looking to explore native development, full-stack engineering, and make more games along the way."],
    ] satisfies InfoPart[][],
  },
  experience: {
    label: "Experience",
    entries: [
      {
        title: "Company name",
        subtitle: "Role",
        years: "20XX - 20XX",
        details: ["One line on what I did there", "Another line on what I shipped"],
        photo: { src: "/about/sea.jpg", alt: "Sahil from behind, standing on rocks by the sea", ratio: "landscape", caption: "Caption for this photo", frost: ["tr", "bl"] },
      },
    ] satisfies Experience[],
  },
  foundations: {
    label: "Foundations",
    beliefs: [
      { title: "Belief one", body: "A few lines on something I believe about design, engineering or art. Placeholder." },
      { title: "Belief two", body: "A few lines on something I believe about design, engineering or art. Placeholder." },
    ] satisfies Belief[],
  },
  tangents: {
    label: "/tangents",
    filter: "Filter tangents",
    tabs: {
      mixtape: "Mixtape",
      books: "Books",
      shows: "Animes & shows",
      games: "Games",
    } satisfies Record<TangentTab, string>,
    player: {
      previous: "Previous album",
      next: "Next album",
      play: "Play",
      pause: "Pause",
      unlinked: "Add a Spotify link to play this track",
      tracks: "Tracks",
    },
    albums: [
      {
        title: "Album one",
        tracks: Array.from({ length: 10 }, (_, index): Track => ({ title: `Track ${index + 1}`, length: "3:14" })),
      },
      {
        title: "Album two",
        tracks: Array.from({ length: 8 }, (_, index): Track => ({ title: `Track ${index + 1}`, length: "3:14" })),
      },
      {
        title: "Album three",
        tracks: Array.from({ length: 6 }, (_, index): Track => ({ title: `Track ${index + 1}`, length: "3:14" })),
      },
    ] satisfies Album[],
    books: Array.from({ length: 6 }, (_, index): Book => ({ title: `Book ${index + 1}` })),
    shows: Array.from({ length: 6 }, (_, index): Pick => ({
      title: `Show ${index + 1}`,
      quote: "a one-line take on why I keep coming back to it",
    })),
    games: Array.from({ length: 6 }, (_, index): Pick => ({
      title: `Game ${index + 1}`,
      quote: "a one-line take on why I keep coming back to it",
    })),
  },
};

export const spotify = {
  api: "https://open.spotify.com/embed/iframe-api/v1",
  uri: (link: string) => {
    const id = link.match(/track[/:]([A-Za-z0-9]+)/)?.[1];
    return id ? `spotify:track:${id}` : null;
  },
  height: 80,
};
