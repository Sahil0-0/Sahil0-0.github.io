import { icons, type IconName } from "@/app/config/icons";

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d={icons[name]} />
    </svg>
  );
}
