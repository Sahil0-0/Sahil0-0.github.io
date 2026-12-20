"use client";

import { motion } from "motion/react";
import { ExpandableText } from "@/app/components/ExpandableText";
import { emphasisColor, entry, entryVariants, timeline } from "@/app/config/motion";
import type { Expandable, IntroPart } from "@/app/config/site";
import { useEntryTransition } from "@/app/hooks/useEntryTransition";

type Piece = { text: string; phrase?: number };
type Token = { space: string } | { pieces: Piece[]; glued: boolean } | { expandable: Expandable };

function tokenize(parts: IntroPart[]): Token[] {
  const tokens: Token[] = [];
  let current: Piece[] = [];
  let phrase = 0;
  let glued = false;
  const close = () => {
    if (current.length) tokens.push({ pieces: current, glued });
    current = [];
    glued = false;
  };
  for (const part of parts) {
    if ("title" in part) {
      close();
      tokens.push({ expandable: part });
      glued = true;
      continue;
    }
    for (const bit of part.text.split(/(\s+)/)) {
      if (!bit) continue;
      if (/^\s+$/.test(bit)) {
        close();
        tokens.push({ space: bit });
      } else {
        current.push({ text: bit, phrase: part.strong ? phrase : undefined });
      }
    }
    if (part.strong) phrase += 1;
  }
  close();
  return tokens;
}

export function IntroText({ parts }: { parts: IntroPart[] }) {
  const transition = useEntryTransition();
  let word = 0;
  return tokenize(parts).map((token, index) => {
    if ("space" in token) return token.space.includes("\n") ? <br key={index} /> : token.space;
    const delay = timeline.intro + word++ * entry.wordStagger;
    if ("expandable" in token) {
      return (
        <ExpandableText
          key={index}
          {...token.expandable}
          variants={entryVariants}
          initial="hidden"
          animate="shown"
          transition={transition(delay)}
        />
      );
    }
    return (
      <motion.span
        key={index}
        className={token.glued ? undefined : "inline-block"}
        variants={entryVariants}
        initial="hidden"
        animate="shown"
        transition={transition(delay)}
      >
        {token.pieces.map((piece, pieceIndex) =>
          piece.phrase === undefined ? (
            piece.text
          ) : (
            <motion.span
              key={pieceIndex}
              initial={{ color: emphasisColor.from }}
              animate={{ color: emphasisColor.to }}
              transition={transition(
                timeline.emphasis + piece.phrase * timeline.emphasisStep,
                timeline.emphasisDuration,
              )}
            >
              {piece.text}
            </motion.span>
          ),
        )}
      </motion.span>
    );
  });
}
