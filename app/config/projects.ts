export type ProjectGroup = "Dev" | "Design" | "Collabs" | "Play";

export type PlayCategory = "apps" | "games" | "sandbox";

export type ProjectSection = {
  slug: string;
  title: string;
  collab?: boolean;
};

export type ProjectView = {
  sections: ProjectSection[];
};

export type Project = {
  slug: string;
  title: string;
  subtitle?: string;
  groups: ProjectGroup[];
  category?: PlayCategory;
  sections?: ProjectSection[];
  overview?: ProjectView;
  views?: Partial<Record<ProjectGroup, ProjectView>>;
  year?: string;
};

export const workGroups: ProjectGroup[] = ["Dev", "Design", "Collabs"];

export const playGroup: ProjectGroup = "Play";

export const playCategories: PlayCategory[] = ["apps", "games", "sandbox"];

export const projects: Project[] = [
  {
    slug: "under-25",
    title: "Under25",
    subtitle: "Chat, KYC and rewards",
    groups: ["Dev", "Design"],
    sections: [
      { slug: "kyc-verification", title: "KYC Verification" },
      { slug: "rewards", title: "Rewards Section" },
      { slug: "space-moderation", title: "Space Moderation" },
      { slug: "content-moderation", title: "Content Moderation" },
      { slug: "global-search", title: "Global Search" },
      { slug: "chat-package", title: "Chat Package" },
    ],
  },
  {
    slug: "bruised-passports",
    title: "Bruised Passports",
    subtitle: "Curated experiences",
    groups: ["Dev", "Design"],
    sections: [{ slug: "curated-experiences", title: "Curated Experiences" }],
  },
  { slug: "bluestone", title: "BlueStone", groups: ["Dev", "Design"] },
  { slug: "vikasana", title: "Vikasana", groups: ["Design"] },
  { slug: "cfe", title: "CFE", groups: ["Design"] },
  { slug: "viral-fission-redbull-ferrari", title: "VF x RedBull x Ferrari", groups: ["Collabs"] },
  { slug: "under-25-netflix", title: "Under25 x Netflix", groups: ["Collabs"] },
  { slug: "under-25-jio", title: "Under25 x JIO", groups: ["Collabs"] },
  { slug: "under-25-google", title: "Under25 x Google", groups: ["Collabs"] },
  { slug: "chronos", title: "Chronos", groups: ["Play"], category: "apps" },
  { slug: "weather-widget", title: "Weather Widget", subtitle: "Home screen widget", groups: ["Play"], category: "apps" },
  { slug: "finance-tracker", title: "Finance Tracker", groups: ["Play"], category: "apps" },
  { slug: "near-liquor", title: "Near Liquor", groups: ["Play"], category: "apps" },
  { slug: "pikcii", title: "Pikcii", subtitle: "Pictures into text art", groups: ["Play"], category: "apps" },
  { slug: "timeline", title: "Timeline", groups: ["Play"], category: "apps" },
  { slug: "sen", title: "SEN", groups: ["Play"], category: "apps" },
  { slug: "rip-tide", title: "Rip Tide", subtitle: "Pixel-art hoverboard game", groups: ["Play"], category: "games" },
  { slug: "elementals", title: "Elementals", groups: ["Play"], category: "games" },
  { slug: "samurai-fight", title: "Samurai Fight", groups: ["Play"], category: "games" },
  { slug: "bye-bye-mod", title: "Bye - Bye Mod", groups: ["Play"], category: "sandbox" },
  { slug: "particles", title: "Particles", groups: ["Play"], category: "sandbox" },
  { slug: "search-ui", title: "Search UI", groups: ["Play"], category: "sandbox" },
];
