import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types";
import type { PinnedExplorerOptions } from "../types";

const defaultOptions: Required<PinnedExplorerOptions> = {
  title: "Explorer",
  pinnedTag: "publish/pinned",
  pinnedTitle: "Pinned",
  recentTitle: "Recent",
};

const style = `
@media all and (max-width: 800px) {
  .page > #quartz-body > :not(.sidebar.left:has(.explorer)) {
    transition: transform 300ms ease-in-out;
  }
  .page > #quartz-body.lock-scroll > :not(.sidebar.left:has(.explorer)) {
    transform: translateX(100dvw);
    transition: transform 300ms ease-in-out;
  }
  .page > #quartz-body .sidebar.left:has(.explorer) {
    box-sizing: border-box;
    position: sticky;
    background-color: var(--light);
    padding: 1rem 0 1rem 0;
    margin: 0;
  }
}

.explorer {
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  min-height: 1.2rem;
  flex: 0 1 auto;
}
.explorer.collapsed {
  flex: 0 1 1.2rem;
}
.explorer.collapsed .fold {
  transform: rotateZ(-90deg);
}
.explorer.collapsed > .explorer-content {
  display: none;
}
.explorer .fold {
  margin-left: 0.5rem;
  transition: transform 0.3s ease;
  opacity: 0.8;
}
@media all and (max-width: 800px) {
  .explorer {
    order: -1;
    height: initial;
    overflow: hidden;
    flex-shrink: 0;
    align-self: flex-start;
    margin-top: auto;
    margin-bottom: auto;
  }
}
.explorer button.mobile-explorer {
  display: none;
}
.explorer button.desktop-explorer {
  display: flex;
}
@media all and (max-width: 800px) {
  .explorer button.mobile-explorer {
    display: flex;
  }
  .explorer button.desktop-explorer {
    display: none;
  }
}
.explorer svg {
  pointer-events: all;
  transition: transform 0.35s ease;
}
.explorer svg > polyline {
  pointer-events: none;
}

button.mobile-explorer,
button.desktop-explorer {
  background-color: transparent;
  border: none;
  text-align: left;
  cursor: pointer;
  padding: 0;
  color: var(--dark);
  display: flex;
  align-items: center;
}
button.mobile-explorer h2,
button.desktop-explorer h2 {
  font-size: 1rem;
  display: inline-block;
  margin: 0;
}

.explorer-content {
  list-style: none;
  overflow: hidden;
  overflow-y: auto;
  margin-top: 0.5rem;
}
.explorer-content ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.explorer-content ul.explorer-ul {
  overscroll-behavior: contain;
}
.explorer-content ul li > a {
  color: var(--dark);
  opacity: 0.75;
  pointer-events: all;
}
.explorer-content ul li > a:hover {
  opacity: 1;
}
.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--tertiary);
}

.pinned-explorer-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.65rem 0 0.3rem 0;
  color: var(--gray);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  user-select: none;
}
.pinned-explorer-section:first-child {
  margin-top: 0.15rem;
}
.pinned-explorer-section::after {
  content: "";
  flex: 1 1 auto;
  height: 1px;
  background-color: var(--lightgray);
}

@media all and (max-width: 800px) {
  .explorer.collapsed {
    flex: 0 0 34px;
  }
  .explorer.collapsed > .explorer-content {
    display: block;
    transform: translateX(-100vw);
    visibility: hidden;
  }
  .explorer:not(.collapsed) {
    flex: 0 0 34px;
  }
  .explorer:not(.collapsed) > .explorer-content {
    transform: translateX(0);
    visibility: visible;
  }
  .explorer .explorer-content {
    box-sizing: border-box;
    z-index: 100;
    position: absolute;
    top: 0;
    left: 0;
    margin-top: 0;
    background-color: var(--light);
    max-width: 100vw;
    width: 100vw;
    transform: translateX(-100vw);
    transition:
      transform 200ms ease,
      visibility 200ms ease;
    overflow-y: auto;
    padding: 4rem 1.5rem 2rem 1.5rem;
    height: 100dvh;
    max-height: 100dvh;
    visibility: hidden;
  }
  .explorer .mobile-explorer {
    margin: 0;
    padding: 5px;
    z-index: 101;
  }
  .explorer .mobile-explorer .lucide-menu {
    stroke: var(--darkgray);
  }
}
`;

const script = `
function setupPinnedExplorer(e) {
  const currentSlug = (e && e.detail && e.detail.url ? e.detail.url : "").replace(/^\\/+/, "");
  const explorers = document.querySelectorAll("div.explorer.pinned-explorer");

  for (const explorer of explorers) {
    const links = explorer.querySelectorAll("a[data-slug]");
    for (const link of links) {
      const isActive = link.dataset.slug === currentSlug;
      link.classList.toggle("active", isActive);
      link.classList.toggle("is-active", isActive);
    }

    const explorerUl = explorer.querySelector(".explorer-ul");
    if (explorerUl) {
      const scrollTop = sessionStorage.getItem("explorerScrollTop");
      if (scrollTop) {
        explorerUl.scrollTop = parseInt(scrollTop, 10);
      }
    }

    const cleanupHandlers = [];
    const buttons = explorer.getElementsByClassName("explorer-toggle");
    for (const button of buttons) {
      const onClick = function () {
        const nearest = this.closest(".explorer");
        if (!nearest) return;
        const collapsed = nearest.classList.toggle("collapsed");
        nearest.setAttribute("aria-expanded", collapsed ? "false" : "true");
        if (!collapsed) {
          document.documentElement.classList.add("mobile-no-scroll");
        } else {
          document.documentElement.classList.remove("mobile-no-scroll");
        }
      };
      button.addEventListener("click", onClick);
      cleanupHandlers.push(() => button.removeEventListener("click", onClick));
    }

    const mobileExplorer = explorer.querySelector(".mobile-explorer");
    if (mobileExplorer && mobileExplorer.checkVisibility && mobileExplorer.checkVisibility()) {
      explorer.classList.add("collapsed");
      explorer.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("mobile-no-scroll");
    }

    if (typeof window !== "undefined" && window.addCleanup) {
      window.addCleanup(() => cleanupHandlers.forEach((fn) => fn()));
    }
  }
}

document.addEventListener("nav", setupPinnedExplorer);
document.addEventListener("render", setupPinnedExplorer);
document.addEventListener("prenav", () => {
  const explorer = document.querySelector(".pinned-explorer .explorer-ul");
  if (!explorer) return;
  sessionStorage.setItem("explorerScrollTop", explorer.scrollTop.toString());
});
`;

interface NoteDates {
  created?: Date | string;
  modified?: Date | string;
  published?: Date | string;
}

interface NoteFileData {
  slug?: string;
  unlisted?: boolean;
  dates?: NoteDates;
  frontmatter?: {
    title?: string;
    tags?: unknown[];
    [key: string]: unknown;
  };
}

function getModifiedTime(file: NoteFileData): number {
  const dt =
    file.dates?.modified ?? file.dates?.created ?? file.dates?.published;
  if (!dt) return 0;
  const time = new Date(dt).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function getTitle(file: NoteFileData): string {
  return file.frontmatter?.title || file.slug || "";
}

function sortByRecentModified(a: NoteFileData, b: NoteFileData): number {
  const diff = getModifiedTime(b) - getModifiedTime(a);
  if (diff !== 0) return diff;
  return getTitle(a).localeCompare(getTitle(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function hasTag(file: NoteFileData, targetTag: string): boolean {
  const rawTags = file.frontmatter?.tags;
  if (!Array.isArray(rawTags)) return false;
  const normalizedTarget = targetTag.replace(/^#/, "").trim();
  return rawTags.some(
    (tag) => String(tag).replace(/^#/, "").trim() === normalizedTarget,
  );
}

function isNavigableNote(file: NoteFileData): boolean {
  if (!file || !file.slug) return false;
  if (file.unlisted === true) return false;
  const slug = String(file.slug);
  if (
    slug === "index" ||
    slug === "404" ||
    slug === "tags" ||
    slug.startsWith("tags/")
  ) {
    return false;
  }
  return true;
}

function resolveRelativeHref(currentSlug: string, targetSlug: string): string {
  const normalizedCurrent = currentSlug.replace(/^\/+|\/+$/g, "");
  const depth =
    normalizedCurrent === "" ? 0 : normalizedCurrent.split("/").length - 1;
  const prefix = depth === 0 ? "." : Array(depth).fill("..").join("/");
  const cleanTarget = targetSlug
    .replace(/^\/+/, "")
    .replace(/(^|\/)index$/, "$1");
  return cleanTarget === "" ? `${prefix}/` : `${prefix}/${cleanTarget}`;
}

let numExplorers = 0;

export default ((userOpts?: Partial<PinnedExplorerOptions>) => {
  const opts: Required<PinnedExplorerOptions> = {
    ...defaultOptions,
    ...userOpts,
  };

  const PinnedExplorer: QuartzComponent = (props: QuartzComponentProps) => {
    const { allFiles = [], fileData } = props;
    const displayClass = (
      props as { displayClass?: "mobile-only" | "desktop-only" }
    ).displayClass;
    const currentSlug = (fileData as NoteFileData | undefined)?.slug ?? "";
    const id = `pinned-explorer-${numExplorers++}`;

    const notes = (allFiles as NoteFileData[]).filter(isNavigableNote);
    const pinnedNotes = notes
      .filter((file) => hasTag(file, opts.pinnedTag))
      .sort(sortByRecentModified);
    const recentNotes = notes
      .filter((file) => !hasTag(file, opts.pinnedTag))
      .sort(sortByRecentModified);

    const renderItem = (note: NoteFileData) => {
      const slug = note.slug ?? "";
      const isActive = slug === currentSlug;
      const href = resolveRelativeHref(currentSlug, slug);
      return (
        <li key={slug}>
          <a
            href={href}
            data-slug={slug}
            class={
              isActive
                ? "nav-file-title tree-item-self active is-active"
                : "nav-file-title tree-item-self"
            }
          >
            {getTitle(note)}
          </a>
        </li>
      );
    };

    const className = [
      displayClass,
      "explorer",
      "pinned-explorer",
      "nav-files-container",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div class={className}>
        <button
          type="button"
          class="explorer-toggle mobile-explorer"
          data-mobile={true}
          aria-controls={id}
          aria-label={opts.title}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="lucide-menu"
          >
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
        <button
          type="button"
          class="title-button explorer-toggle desktop-explorer"
          data-mobile={false}
          aria-expanded={true}
        >
          <h2>{opts.title}</h2>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="5 8 14 8"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="fold"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <div id={id} class="explorer-content" aria-expanded={true} role="group">
          <ul class="explorer-ul">
            {pinnedNotes.length > 0 && (
              <>
                <li class="pinned-explorer-section" role="presentation">
                  {opts.pinnedTitle}
                </li>
                {pinnedNotes.map(renderItem)}
              </>
            )}
            {recentNotes.length > 0 && (
              <>
                <li class="pinned-explorer-section" role="presentation">
                  {opts.recentTitle}
                </li>
                {recentNotes.map(renderItem)}
              </>
            )}
          </ul>
        </div>
      </div>
    );
  };

  PinnedExplorer.css = style;
  PinnedExplorer.afterDOMLoaded = script;
  return PinnedExplorer;
}) satisfies QuartzComponentConstructor<Partial<PinnedExplorerOptions>>;
