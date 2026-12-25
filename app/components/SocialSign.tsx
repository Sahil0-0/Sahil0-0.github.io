import { socials } from "@/app/config/socials";

function Chevron() {
  return <svg viewBox="0 0 30 48" aria-hidden="true"><path d="M20 3 1 24l19 21 9-7-14-14 14-14Z" fill="currentColor"/></svg>;
}

export function SignFace() {
  const name = <span><Chevron />{socials.sign}</span>;
  return (
    <span className="signature-social-window" aria-hidden="true">
      <span className="signature-social-track">
        {name}
        <span><Chevron /><Chevron /><Chevron /><Chevron /></span>
        {name}
      </span>
    </span>
  );
}
