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
  owned?: string[];
};

export type NavFilter = {
  all?: string;
  options: string[];
  marks?: Record<string, string>;
  stacked?: boolean;
  apart?: string;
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
  workLabel: "All projects",
  work: {
    docs: "Docs",
    canvas: "Canvas",
    view: "View",
    role: "Role",
    summary: "Summary",
    minutes: "min read",
    read: "Read the full documentation",
    open: "Read the documentation",
    contents: "Contents",
    overview: "Overview",
    parts: "Sections",
    next: "Next",
    outline: "Only the outline is written down so far.",
    empty: "No notes for this one yet.",
    blank: "Your screen goes here",
    notes: "Notes go here.",
    zoom: "Zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit everything",
    gallery: "Art gallery",
    more: "View more",
  },
  nav: {
    work: "Work",
    workPath: "/work",
    artPath: "/art",
    aboutPath: "/about",
    about: "About",
    art: "Art",
    back: "Back to the pole",
    play: "All Play, No Work",
    collabMark: "x",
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
    { label: "Art", href: "/art", slug: "art" },
  ] satisfies NavLink[],
  cv: { label: "Download CV", href: "/Sahil-Singh-CV.pdf", file: "Sahil-Singh-CV.pdf" },
  contact: {
    label: "Contact",
    links: [
      { label: email, href: `mailto:${email}`, external: true, icon: "mail" },
      { label: "GitHub", href: "https://github.com/Sahil0-0", external: true, icon: "github" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/codedbysahil", external: true, icon: "linkedin" },
      { label: "X", href: "https://x.com/codedbySahil", external: true, icon: "x" },
    ],
  } satisfies NavGroup,
};
