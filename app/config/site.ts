import type { ReactNode } from "react";
import type { IconName } from "@/app/config/icons";

export type NavLink = {
  label: string;
  href: string;
  slug?: string;
  greeting?: boolean;
  external?: boolean;
  tags?: string[];
  childrenBy?: Record<string, NavLink[]>;
  children?: NavLink[];
  icon?: IconName;
  mark?: string;
  more?: boolean;
};

export type NavFilter = {
  all?: string;
  options: string[];
  marks?: Record<string, string>;
  stacked?: boolean;
};

export type NavGroup = {
  label: string;
  links: NavLink[];
  filter?: NavFilter;
};

export type Expandable = {
  title: string;
  emoji: ReactNode;
  description: string;
};

export type IntroPart = { text: string; strong?: boolean } | Expandable;

const email = "codedbysahil@gmail.com";

export const site = {
  wordmark: "codedbysahil",
  email,
  name: "Sahil Singh",
  role: "developer, designer and artist",
  greeting: "Hello there!",
  wave: "👋",
  externalMark: "↗",
  intro: [
    { text: "I'm " },
    { text: "Sahil", strong: true },
    { text: ", an " },
    { title: "engineer", emoji: "💻", description: "building mobile apps, web experiences and games" },
    { text: " who cares a little too much about " },
    { title: "design", emoji: "✳️", description: "and the small details in every interaction" },
    { text: ", makes " },
    { title: "art", emoji: "✏️", description: "in the form of sketches and stickers" },
    {
      text: " for the fun of it and rarely takes the shortest route.\nA few too many interests, and no intention of narrowing them down.",
    },
  ] satisfies IntroPart[],
  renovation: {
    label: "Under renovation",
    title: "Snowed in on small screens.",
    body: "Something's still being dug out here. Mobile web isn't ready yet, so open the portfolio on a desktop browser and help pull it up.",
    width: "1024px needed",
    send: "Send link to my desktop",
    sent: "Link ready, see you there",
  },
  workLabel: "Selected work",
  nav: {
    work: "Work",
    play: "All Play, No Work",
    collabMark: "x",
    seeAll: "See all projects",
    all: "All",
    filter: "Filter",
    current: "has the page you are viewing",
    categories: {
      apps: "Apps",
      games: "Games",
      sandbox: "Sandbox",
    },
  },
  pages: [
    { label: "About", href: "/about", slug: "about" },
    { label: "CV", href: "#" },
    { label: "Say Hi !!", href: "#", greeting: true },
  ] satisfies NavLink[],
  contact: {
    label: "Contact",
    links: [
      { label: email, href: `mailto:${email}`, external: true, icon: "mail" },
      { label: "GitHub", href: "https://github.com/Sahil0-0", external: true, icon: "github" },
      { label: "LinkedIn", href: "#", external: true, icon: "linkedin" },
      { label: "X", href: "#", external: true, icon: "x" },
    ],
  } satisfies NavGroup,
};
