"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

const edges = ["start", "end"] as const;

function lineRects(range: Range, node: Text) {
  const parent = node.parentElement;
  if (!parent || !range.intersectsNode(node)) return [];
  const style = getComputedStyle(parent);
  if (
    (style.userSelect || style.webkitUserSelect) === "none" ||
    parent.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false ||
    parent.getBoundingClientRect().width <= 1
  ) {
    return [];
  }
  const part = document.createRange();
  part.selectNodeContents(node);
  if (node === range.startContainer) part.setStart(node, range.startOffset);
  if (node === range.endContainer) part.setEnd(node, range.endOffset);
  if (!part.toString().trim()) return [];
  const line = parseFloat(style.lineHeight);
  return Array.from(part.getClientRects())
    .filter((rect) => rect.width > 0.5)
    .map((rect) => {
      const height = Math.max(line || 0, rect.height);
      return { left: rect.left, right: rect.right, top: rect.top + (rect.height - height) / 2, height };
    });
}

function selectionEnds(range: Range) {
  const root = range.commonAncestorContainer;
  const nodes: Text[] = [];
  if (root instanceof Text) {
    nodes.push(root);
  } else {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (range.intersectsNode(walker.currentNode)) nodes.push(walker.currentNode as Text);
    }
  }
  let first: ReturnType<typeof lineRects>[number] | undefined;
  let last: typeof first;
  for (let index = 0; index < nodes.length && !first; index++) first = lineRects(range, nodes[index])[0];
  for (let index = nodes.length - 1; index >= 0 && !last; index--) last = lineRects(range, nodes[index]).at(-1);
  if (!first || !last) return null;
  return [
    { x: first.left, top: first.top, height: first.height },
    { x: last.right, top: last.top, height: last.height },
  ];
}

function caretAt(x: number, y: number) {
  if (document.caretPositionFromPoint) {
    const position = document.caretPositionFromPoint(x, y);
    return position && { node: position.offsetNode, offset: position.offset };
  }
  const range = document.caretRangeFromPoint(x, y);
  return range && { node: range.startContainer, offset: range.startOffset };
}

export function SelectionHandles() {
  const layer = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ node: Node; offset: number; lift: number } | null>(null);

  useEffect(() => {
    const host = layer.current;
    if (!host || matchMedia("(pointer: coarse)").matches) return;
    let pressed = false;
    let frame = 0;
    const place = () => {
      frame = 0;
      const selection = getSelection();
      const ends = !pressed && selection?.rangeCount && !selection.isCollapsed ? selectionEnds(selection.getRangeAt(0)) : null;
      Array.from(host.children as HTMLCollectionOf<HTMLElement>).forEach((handle, index) => {
        handle.hidden = !ends;
        if (!ends) return;
        handle.style.translate = `${ends[index].x}px ${ends[index].top}px`;
        handle.style.height = `${ends[index].height}px`;
      });
      if (ends) queue();
    };
    const queue = () => {
      frame ||= requestAnimationFrame(place);
    };
    const press = (event: PointerEvent) => {
      if (event.button !== 0 || host.contains(event.target as Node)) return;
      pressed = true;
      queue();
    };
    const release = () => {
      pressed = false;
      queue();
    };
    document.addEventListener("selectionchange", queue);
    addEventListener("pointerdown", press, true);
    addEventListener("pointerup", release, true);
    addEventListener("pointercancel", release, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("selectionchange", queue);
      removeEventListener("pointerdown", press, true);
      removeEventListener("pointerup", release, true);
      removeEventListener("pointercancel", release, true);
    };
  }, []);

  const grab = (event: ReactPointerEvent<HTMLElement>) => {
    const selection = getSelection();
    const handle = event.currentTarget.parentElement;
    if (event.button !== 0 || !selection?.rangeCount || !handle) return;
    event.preventDefault();
    const range = selection.getRangeAt(0);
    const bar = handle.getBoundingClientRect();
    const lift = bar.top + bar.height / 2 - event.clientY;
    anchor.current =
      event.currentTarget.dataset.edge === "start"
        ? { node: range.endContainer, offset: range.endOffset, lift }
        : { node: range.startContainer, offset: range.startOffset, lift };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: ReactPointerEvent<HTMLElement>) => {
    const fixed = anchor.current;
    const host = layer.current;
    if (!fixed || !host) return;
    host.style.visibility = "hidden";
    const point = caretAt(event.clientX, event.clientY + fixed.lift);
    host.style.visibility = "";
    if (!(point?.node instanceof Text) || (point.node === fixed.node && point.offset === fixed.offset)) return;
    getSelection()?.setBaseAndExtent(fixed.node, fixed.offset, point.node, point.offset);
  };

  const drop = () => {
    anchor.current = null;
  };

  return (
    <div ref={layer} aria-hidden className="contents">
      {edges.map((edge) => (
        <div key={edge} hidden className="pointer-events-none fixed top-0 left-0 z-100 -ml-px w-0.5 bg-ios">
          <span
            data-edge={edge}
            className={`pointer-events-auto absolute left-1/2 size-2.5 -translate-x-1/2 cursor-grab touch-none rounded-full bg-ios select-none before:absolute before:-inset-1.5 active:cursor-grabbing ${edge === "start" ? "bottom-full" : "top-full"}`}
            onPointerDown={grab}
            onPointerMove={drag}
            onPointerUp={drop}
            onLostPointerCapture={drop}
          />
        </div>
      ))}
    </div>
  );
}
