/**
 * @file packages/agent-ui/src/use-viewport-autoscroll.ts
 * @description Smart chat auto-scroll: snaps to bottom on new turns, pins during streaming, and yields immediately when the user scrolls up.
 * @module @yuva-devlab/agent-ui/use-viewport-autoscroll
 */

import { useEffect, useRef, useState, type WheelEvent } from "react";
import { AGENT_CHAT_DEFAULTS } from "./constants";

/** Manages smart auto-scroll and "jump to latest" state for a streaming chat viewport. */
export function useViewportAutoScroll(
  messageCount: number,
  latestTick: unknown,
) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isPinnedRef = useRef(true);
  const prevCountRef = useRef(messageCount);
  const [showJumpButton, setShowJumpButton] = useState(false);

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    isPinnedRef.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isNewTurn = messageCount > prevCountRef.current;
    prevCountRef.current = messageCount;
    if (isNewTurn) {
      isPinnedRef.current = true;
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      return;
    }
    if (isPinnedRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messageCount, latestTick]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isFar =
      distanceFromBottom > AGENT_CHAT_DEFAULTS.AUTO_SCROLL_THRESHOLD_PX;
    if (!isFar) isPinnedRef.current = true;
    setShowJumpButton(isFar);
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (e.deltaY < 0) isPinnedRef.current = false;
  };

  const handleTouchMove = () => {
    isPinnedRef.current = false;
  };

  return {
    scrollRef,
    showJumpButton,
    scrollToBottom,
    handleScroll,
    handleWheel,
    handleTouchMove,
  };
}
