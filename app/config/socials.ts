import type { IconName } from "@/app/config/icons";
import { site } from "@/app/config/site";

export type SocialKey = "github" | "x" | "mail";
export type Social = { key: SocialKey; label: string; href: string; prefix: string; handle: string; suffix: string };

const linkTo = (icon: IconName) => site.contact.links.find((link) => link.icon === icon)?.href ?? "";
const profile = (key: SocialKey, label: string, prefix: string): Social => ({
  key, label, href: linkTo(key), prefix, handle: linkTo(key).split("/").pop() ?? "", suffix: "",
});
const [mailbox, host] = site.email.split("@");

export const socials = {
  sign: "Socials",
  dwell: 2600,
  swipe: 30,
  github: {
    avatar: "https://avatars.githubusercontent.com/u/66127393?v=4&s=160",
    name: "Sahil",
    status: "🏠",
    follow: "Follow",
    bio: "All it takes is a coffee",
    readme: "/socials/github-readme.svg",
  },
  x: {
    avatar: "/socials/x-avatar.jpg",
    banner: "/socials/x-banner.jpg",
    name: site.name,
    bio: ["Mobile Dev |", "Building visuals one commit at a time | Part-time gamer and artist ✨"],
  },
  mail: { title: "Hey Sahil! 👀", to: "To:", from: "Cc/Bcc, From:", sender: "you@yourteam.com", subject: "Subject:" },
  cards: [
    profile("github", "GitHub", "github.com/"),
    profile("x", "X", "x.com/"),
    { key: "mail", label: "Email", href: linkTo("mail"), prefix: "", handle: mailbox, suffix: `@${host}` } satisfies Social,
  ],
};
