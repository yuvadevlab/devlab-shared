import { useEffect, useState } from "react";

export interface UseAgentShellStateOptions {
  defaultSidebarOpen: boolean;
  controlledSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  controlledFullscreen?: boolean;
  onFullscreenChange?: (open: boolean) => void;
}

/** Manages desktop/mobile sidebar collapse and fullscreen focus-mode state for AgentChat. */
export function useAgentShellState({
  defaultSidebarOpen,
  controlledSidebarOpen,
  onSidebarOpenChange,
  controlledFullscreen,
  onFullscreenChange,
}: UseAgentShellStateOptions) {
  const [internalSidebarOpen, setInternalSidebarOpen] =
    useState(defaultSidebarOpen);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [internalFullscreen, setInternalFullscreen] = useState(false);

  const isSidebarOpen = controlledSidebarOpen ?? internalSidebarOpen;
  const isFullscreen = controlledFullscreen ?? internalFullscreen;

  const setSidebarOpen = (next: boolean) => {
    setInternalSidebarOpen(next);
    onSidebarOpenChange?.(next);
  };

  const setFullscreen = (next: boolean) => {
    setInternalFullscreen(next);
    onFullscreenChange?.(next);
  };

  useEffect(() => {
    if (!isFullscreen || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInternalFullscreen(false);
        onFullscreenChange?.(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, onFullscreenChange]);

  const toggleSidebar = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 900px)").matches
    ) {
      setIsMobileSidebarOpen((prev) => !prev);
      return;
    }
    setSidebarOpen(!isSidebarOpen);
  };

  return {
    isSidebarOpen,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    isFullscreen,
    toggleSidebar,
    toggleFullscreen: () => setFullscreen(!isFullscreen),
  };
}
