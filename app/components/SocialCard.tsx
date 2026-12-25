"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/app/components/Icon";
import { socials, type Social } from "@/app/config/socials";

const picture = (...urls: string[]) => ({ backgroundImage: urls.map((url) => `url("${url}")`).join(", ") });

function MailFace({ card }: { card: Social }) {
  const { title, to, from, sender, subject } = socials.mail;
  return (
    <span className="social-face social-face-mail">
      <span className="social-grip"/>
      <span className="social-tools">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V6m-5 5 5-5 5 5"/></svg>
      </span>
      <b>{title}</b>
      <span className="social-field"><i>{to}</i><em>{card.handle}{card.suffix}</em></span>
      <span className="social-field"><i>{from}</i><i>{sender}</i></span>
      <span className="social-field">
        <i>{subject}</i>{title}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17h14l-2-3v-4a5 5 0 0 0-10 0v4l-2 3Zm5 3h4"/></svg>
      </span>
    </span>
  );
}

function GithubFace({ card }: { card: Social }) {
  const { avatar, name, status, follow, bio, readme } = socials.github;
  return (
    <span className="social-face social-face-github">
      <span className="social-who">
        <span className="social-avatar" style={picture(avatar)}><span>{status}</span></span>
        <span><b>{name}</b><i>{card.handle}</i></span>
        <span className="social-follow">{follow}</span>
      </span>
      <span>{bio}</span>
      <span className="social-readme" style={picture(readme)}/>
    </span>
  );
}

function XFace({ card }: { card: Social }) {
  const { avatar, banner, name, bio } = socials.x;
  return (
    <span className="social-face social-face-x">
      <span className="social-banner" style={picture(banner)}/>
      <span className="social-avatar" style={picture(avatar)}/>
      <b>{name}</b>
      <i>@{card.handle}</i>
      <span className="social-bio">{bio.map((line) => <span key={line}>{line}</span>)}</span>
    </span>
  );
}

const faces = { github: GithubFace, x: XFace, mail: MailFace };

export function SocialCard({ active }: { active: boolean }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const from = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = socials.cards.length;
  const current = socials.cards[index];

  useEffect(() => {
    if (!active || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((index + 1) % count), socials.dwell);
    return () => clearTimeout(timer);
  }, [active, held, index, count]);

  const release = (event: PointerEvent) => {
    const moved = from.current === null ? 0 : event.clientX - from.current;
    from.current = null;
    swiped.current = Math.abs(moved) > socials.swipe;
    if (swiped.current) setIndex((index - Math.sign(moved) + count) % count);
  };

  return (
    <div
      className="social-card"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onPointerDown={(event) => { from.current = event.clientX; swiped.current = false; }}
      onPointerUp={release}
      onClickCapture={(event) => { if (swiped.current) { event.preventDefault(); event.stopPropagation(); } }}
    >
      <ul className="social-rail">
        {socials.cards.map((card, at) => (
          <li key={card.key}>
            <a
              href={card.href}
              target={card.key === "mail" ? undefined : "_blank"}
              rel="noreferrer"
              draggable={false}
              data-current={at === index}
              aria-label={card.label}
              onPointerEnter={() => setIndex(at)}
              onFocus={() => setIndex(at)}
            >
              <Icon name={card.key}/>
            </a>
          </li>
        ))}
      </ul>
      <div className="social-box">
        <p className="social-link" key={current.key}>
          <Icon name={current.key}/>
          <span>
            {[...`${current.prefix}${current.handle}${current.suffix}`].map((letter, at) => (
              <span
                key={at}
                data-dim={at < current.prefix.length || at >= current.prefix.length + current.handle.length}
                style={{ animationDelay: `${at * 12}ms` }}
              >
                {letter}
              </span>
            ))}
          </span>
        </p>
        <div className="social-deck">
          {socials.cards.map((card, at) => {
            const step = (at - index + count) % count;
            const slot = step === 0 ? "front" : step === 1 ? "right" : step === count - 1 ? "left" : "back";
            const Face = faces[card.key];
            return (
              <div key={card.key} className="social-slot" data-slot={slot}>
                <Face card={card}/>
                {slot === "front" ? (
                  <a
                    href={card.href}
                    target={card.key === "mail" ? undefined : "_blank"}
                    rel="noreferrer"
                    draggable={false}
                    aria-label={`Open ${card.label}: ${card.prefix}${card.handle}${card.suffix}`}
                  />
                ) : (
                  <button type="button" tabIndex={-1} onClick={() => setIndex(at)} aria-label={`Show ${card.label}`}/>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
