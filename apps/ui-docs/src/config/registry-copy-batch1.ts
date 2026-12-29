/**
 * @file apps/ui-docs/src/config/registry-copy-batch1.ts
 * @description Centralized demo copy for resizable, command, context-menu, message, and hover-card docs.
 */

export const REGISTRY_DEMO_COPY_BATCH1 = {
  RESIZABLE: {
    TITLE: "Resizable",
    DESCRIPTION:
      "Accessible resizable panel groups and layout splitters, inspired by Ant Design's Splitter.",
    HORIZONTAL: {
      ID: "horizontal",
      TITLE: "Horizontal Split Panels",
      DESCRIPTION:
        "Side-by-side adjustable panels with drag handles for custom sidebar widths.",
      SIDEBAR: "Sidebar (35%)",
      CONTENT: "Content (65%)",
      CODE: `<ResizablePanelGroup orientation="horizontal">\n  <ResizablePanel defaultSize={35} minSize={20}>\n    <Box>Sidebar</Box>\n  </ResizablePanel>\n  <ResizableHandle withHandle />\n  <ResizablePanel defaultSize={65}>\n    <Box>Content</Box>\n  </ResizablePanel>\n</ResizablePanelGroup>`,
    },
    VERTICAL: {
      ID: "vertical",
      TITLE: "Vertical Split Panels",
      DESCRIPTION:
        "Stacked panels allowing users to adjust output terminal or log console heights.",
      EDITOR: "Code Editor (60%)",
      TERMINAL: "Terminal Logs (40%)",
      CODE: `<ResizablePanelGroup orientation="vertical">\n  <ResizablePanel defaultSize={60} minSize={30}>\n    <Box>Editor</Box>\n  </ResizablePanel>\n  <ResizableHandle withHandle />\n  <ResizablePanel defaultSize={40}>\n    <Box>Terminal</Box>\n  </ResizablePanel>\n</ResizablePanelGroup>`,
    },
  },
  COMMAND: {
    TITLE: "Command",
    DESCRIPTION:
      "Fast, composable, unstyled command menu for React, inspired by modern command palettes and Ant Design's AutoComplete / Global Search.",
    PALETTE: {
      ID: "palette",
      TITLE: "Interactive Command Palette",
      DESCRIPTION:
        "Fast fuzzy-searchable dialog for quick access to actions and resources.",
      PLACEHOLDER: "Type a command or search...",
      EMPTY: "No results found.",
      GROUP_SUGGESTIONS: "Suggestions",
      ITEM_CALENDAR: "Calendar Event",
      ITEM_EMOJI: "Search Emoji",
      ITEM_CALCULATOR: "Calculator",
      GROUP_SETTINGS: "Settings",
      ITEM_PROFILE: "Profile",
      SHORTCUT_PROFILE: "⌘P",
      ITEM_SETTINGS: "Settings",
      SHORTCUT_SETTINGS: "⌘S",
      CODE: `<Command>\n  <CommandInput placeholder="Type a command or search..." />\n  <CommandList>\n    <CommandEmpty>No results found.</CommandEmpty>\n    <CommandGroup heading="Suggestions">\n      <CommandItem><Calendar /><Text as="span">Calendar Event</Text></CommandItem>\n    </CommandGroup>\n  </CommandList>\n</Command>`,
    },
    DEVELOPER: {
      ID: "developer",
      TITLE: "Developer Tools Palette",
      DESCRIPTION:
        "Specialized developer actions with instant keyboard execution.",
      PLACEHOLDER: "Search developer tools...",
      EMPTY: "No matching tool.",
      GROUP_TOOLS: "Agent Tools",
      ITEM_SANDBOX: "Spawn Subagent Sandbox",
      SHORTCUT_SANDBOX: "⌘K",
      ITEM_CACHE: "Flush Vector Cache",
      SHORTCUT_CACHE: "⌘⇧F",
      CODE: `<Command>\n  <CommandInput placeholder="Search developer tools..." />\n  <CommandList>\n    <CommandGroup heading="Agent Tools">\n      <CommandItem><Terminal /><Text as="span">Spawn Subagent</Text><CommandShortcut>⌘K</CommandShortcut></CommandItem>\n    </CommandGroup>\n  </CommandList>\n</Command>`,
    },
  },
  CONTEXT_MENU: {
    TITLE: "Context Menu",
    DESCRIPTION:
      "Displays a menu located at the pointer coordinates upon a right-click or long-press.",
    CANVAS: {
      ID: "canvas",
      TITLE: "Workspace Canvas Actions",
      DESCRIPTION:
        "Standard contextual menu triggered by right-clicking on a canvas or drawing region.",
      TRIGGER: "Right-click inside this workspace",
      BACK: "Back",
      BACK_SHORTCUT: "⌘[",
      FORWARD: "Forward",
      FORWARD_SHORTCUT: "⌘]",
      RELOAD: "Reload Pipeline",
      RELOAD_SHORTCUT: "⌘R",
      INSPECT: "Inspect Agent State",
      CODE: `<ContextMenu>\n  <ContextMenuTrigger>Right-click inside this workspace</ContextMenuTrigger>\n  <ContextMenuContent>\n    <ContextMenuItem><Text as="span">Back</Text><ContextMenuShortcut>⌘[</ContextMenuShortcut></ContextMenuItem>\n  </ContextMenuContent>\n</ContextMenu>`,
    },
    EDITOR: {
      ID: "editor",
      TITLE: "Editor Context with Toggles",
      DESCRIPTION:
        "Code and document contextual menu featuring shortcuts and persistent toggles.",
      TRIGGER: "Right-click code snippet area",
      FORMAT: "Format Document",
      FORMAT_SHORTCUT: "⇧⌥F",
      COPY_PATH: "Copy Path",
      COPY_PATH_SHORTCUT: "⌥⌘C",
      TOGGLE_TOKENS: "Show Token Counters",
      TOGGLE_WRAP: "Soft Wrap Lines",
      CODE: `<ContextMenu>\n  <ContextMenuTrigger>Right-click code snippet area</ContextMenuTrigger>\n  <ContextMenuContent>\n    <ContextMenuCheckboxItem checked={showTokens} onCheckedChange={setShowTokens}>\n      Show Token Counters\n    </ContextMenuCheckboxItem>\n  </ContextMenuContent>\n</ContextMenu>`,
    },
  },
  MESSAGE: {
    TITLE: "Message",
    DESCRIPTION:
      "Conversation turn wrapper for user, assistant, and system messages with avatars and interactive action toolbars.",
    CONVERSATION: {
      ID: "conversation",
      TITLE: "Assistant & User Turn",
      DESCRIPTION:
        "Standard conversational stream format with user query, assistant reply, and feedback actions.",
      USER_LABEL: "You",
      USER_TEXT:
        "Can you optimize our database queries to handle 10,000 requests per second?",
      ASSISTANT_LABEL: "DevLab Assistant",
      ASSISTANT_TEXT:
        "To sustain 10k RPS, I recommend adding a Redis caching layer for read-heavy routes, implementing connection pooling via PgBouncer, and batching index lookups.",
      COPY_TEXT:
        "To sustain 10k RPS, I recommend adding a Redis caching layer...",
      RETRY_STATE: "Regenerating...",
      LIKED_STATE: "Liked",
      DISLIKED_STATE: "Disliked",
      FEEDBACK_PREFIX: "Feedback:",
      CODE: `<Message role="assistant">\n  <MessageAvatar role="assistant" />\n  <Box className="dl-message__body">\n    <MessageContent>{reply}</MessageContent>\n    <MessageActions copyText={reply} />\n  </Box>\n</Message>`,
    },
    SYSTEM: {
      ID: "system",
      TITLE: "System / Context Message",
      DESCRIPTION:
        "Muted role message indicating environment context or automated triggers.",
      AVATAR_FALLBACK: "S",
      TEXT: "Connected read-only PostgreSQL schema telemetry.",
      CODE: `<Message role="system">\n  <MessageAvatar role="system" fallback="S" />\n  <Box className="dl-message__body">\n    <MessageContent>Connected read-only PostgreSQL schema telemetry.</MessageContent>\n  </Box>\n</Message>`,
    },
  },
  HOVER_CARD: {
    TITLE: "Hover Card",
    DESCRIPTION:
      "For sighted users to preview content available behind a link, inspired by Ant Design's Popover and GitHub user previews.",
    USER: {
      ID: "user",
      TITLE: "User Profile Preview",
      DESCRIPTION:
        "Displays rich preview information when hovering over a user or handle link.",
      HANDLE: "@yuva-devlab",
      HREF: "https://github.com/yuvarajpattabi",
      INITIALS: "YD",
      NAME: "Yuva DevLab Systems",
      BIO: "Enterprise foundation cloud packages, pure CSS design system, and resilient agentic runtime.",
      JOINED: "Joined October 2026",
      CODE: `<HoverCard>\n  <HoverCardTrigger asChild><a href="https://github.com/yuvarajpattabi">@yuva-devlab</a></HoverCardTrigger>\n  <HoverCardContent>\n    <Heading as="h4">Yuva DevLab Systems</Heading>\n    <Text>Enterprise foundation cloud packages.</Text>\n  </HoverCardContent>\n</HoverCard>`,
    },
    PACKAGE: {
      ID: "package",
      TITLE: "Package Metadata Card",
      DESCRIPTION:
        "Hover card exposing telemetry, versioning, and compliance status for software packages.",
      PKG_NAME: "@yuva-devlab/resilience",
      VERSION: "v0.1.0-alpha",
      STATUS: "Passed Audit",
      DESC: "Adaptive Circuit Breakers, Bulkheads, and RAG semantic caches.",
      META: "License: MIT • Size: 14.2 kB",
      CODE: `<HoverCard>\n  <HoverCardTrigger asChild><Text as="span">@yuva-devlab/resilience</Text></HoverCardTrigger>\n  <HoverCardContent>\n    <Text>Adaptive Circuit Breakers and Bulkheads.</Text>\n  </HoverCardContent>\n</HoverCard>`,
    },
  },
} as const;
