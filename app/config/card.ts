import { site } from "@/app/config/site";

export type AboutMode = "card" | "text";

export type PassField = { label: string; value: string };

export const aboutModes = {
  label: "Show the about page as",
  modes: { card: "Card", text: "Text" } satisfies Record<AboutMode, string>,
};

export const pass = {
  label: `${site.name}, boarding pass`,
  code: "CBS-01/26",
  roles: "Developer · Designer · Artist",
  passenger: { label: "Passenger", value: site.name },
  fields: [
    { label: "From", value: "Code" },
    { label: "To", value: "Design" },
    { label: "Class", value: "Dev · Art" },
    { label: "Seat", value: "01A" },
    { label: "Status", value: "Open to work" },
    { label: "Gate", value: "@Sahil0-0" },
  ] satisfies PassField[],
  stub: { copy: "Copy email", copied: "Copied", failed: "Failed" },
};
