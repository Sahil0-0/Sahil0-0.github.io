export const TABS = [
  { id: "meh", label: "meh", href: "/", icon: "/landing/nav-meh.png" },
  { id: "work", label: "work", href: "/work" },
  { id: "playground", label: "playground", href: "/playground" },
  { id: "resume", label: "resume", href: "/resume.pdf", icon: "/landing/nav-arrow.png" },
  { id: "hi", label: "say hi !!", href: "mailto:codedbysahil@gmail.com", icon: "/landing/nav-spiderman.jpg" },
] as const;

export type TabId = (typeof TABS)[number]["id"];
