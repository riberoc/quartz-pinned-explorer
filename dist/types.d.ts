interface PinnedExplorerOptions {
    /** Heading displayed at the top of the explorer. */
    title?: string;
    /** Tag used to mark notes as pinned (default: "publish/pinned"). */
    pinnedTag?: string;
    /** Section label shown above pinned notes (default: "Pinned"). */
    pinnedTitle?: string;
    /** Section label shown above recent notes (default: "Recent"). */
    recentTitle?: string;
}

export type { PinnedExplorerOptions };
