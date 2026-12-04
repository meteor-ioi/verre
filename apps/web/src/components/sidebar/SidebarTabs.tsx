import { FolderIcon, MessageSquareIcon } from "lucide-react";
import { useRef } from "react";
import type { AppInfo, Project, ThreadSummary } from "~/api/types";
import type { Translate } from "~/i18n";
import { cn } from "~/lib/utils";
import { type SidebarTab, setSidebarTab, usePrefs } from "~/state/prefs";
import type { SidebarRow } from "./Sidebar";

export const SESSIONS_MORE_KEY = "\u0000sessions";
const SESSIONS_PAGE = 15;

/** Compact tab switcher with item counts mounted at the top of the sidebar. */
export function SidebarTabBar({
  t,
  projectCount,
  sessionCount,
}: {
  t: Translate;
  projectCount: number;
  sessionCount: number;
}) {
  const tab = usePrefs((s) => s.sidebarTab);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const options = [
    { value: "projects" as const, label: t("sidebar.projects"), icon: FolderIcon, count: projectCount },
    { value: "sessions" as const, label: t("sidebar.sessions"), icon: MessageSquareIcon, count: sessionCount },
  ];

  const move = (index: number, delta: number) => {
    const next = (index + delta + options.length) % options.length;
    setSidebarTab(options[next]!.value);
    buttonsRef.current[next]?.focus();
  };

  return (
    <div
      className="mt-1 flex w-full rounded-lg bg-input/40 p-0.5"
      role="radiogroup"
      aria-label={t("sidebar.tabView")}
    >
      {options.map((option, index) => {
        const selected = tab === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonsRef.current[index] = el;
            }}
            type="button"
            role="radio"
            tabIndex={selected ? 0 : -1}
            aria-checked={selected}
            onClick={() => setSidebarTab(option.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                move(index, 1);
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                move(index, -1);
              } else if (event.key === "Home") {
                event.preventDefault();
                move(0, 0);
              } else if (event.key === "End") {
                event.preventDefault();
                move(options.length - 1, 0);
              }
            }}
            className={cn(
              "flex h-7 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
              selected && "bg-background text-foreground shadow-xs dark:bg-input/72",
            )}
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{option.label}</span>
            {option.count > 0 ? (
              <span className="shrink-0 text-[11px] font-normal tabular-nums text-muted-foreground/80">
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Builds a flat chronological thread list for the Sessions tab without altering core store logic. */
export function appendSessionTabRows({
  out,
  threads,
  attention,
  pinnedThreads,
  activeId,
  expandedMore,
  projects,
  app,
  t,
  isQuickChatFolder,
  basename,
  pushThread,
}: {
  out: SidebarRow[];
  threads: ThreadSummary[];
  attention: ThreadSummary[];
  pinnedThreads: ThreadSummary[];
  activeId: string | null;
  expandedMore: Record<string, boolean>;
  projects: Project[];
  app: AppInfo | null;
  t: Translate;
  isQuickChatFolder: (cwd: string | null, projects: Project[], app: AppInfo | null) => boolean;
  basename: (path: string | null) => string;
  pushThread: (thread: ThreadSummary, section: "active" | "pinned" | "quick" | "project" | "archived" | "sessions", context?: string) => void;
}) {
  const shown = new Set<string>();
  for (const thread of attention) shown.add(thread.id);
  for (const thread of pinnedThreads) shown.add(thread.id);

  const list = threads
    .filter((thread) => !shown.has(thread.id))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  out.push({ kind: "heading", key: "h:sessions", heading: "sessions", count: list.length });
  if (list.length === 0) {
    if (attention.length === 0 && pinnedThreads.length === 0) {
      out.push({ kind: "empty", key: "e:sessions", text: t("sidebar.noThreads") });
    }
    return;
  }

  const expanded = !!expandedMore[SESSIONS_MORE_KEY];
  const activeIndex = list.findIndex((thread) => thread.id === activeId);
  const limit = expanded ? list.length : Math.max(SESSIONS_PAGE, activeIndex + 1);
  for (const thread of list.slice(0, limit)) {
    const context = isQuickChatFolder(thread.cwd, projects, app) ? t("sidebar.quickChats") : basename(thread.cwd) || undefined;
    pushThread(thread, "sessions", context);
  }
  const hidden = list.length - Math.min(limit, list.length);
  if (hidden > 0 || expanded) {
    out.push({ kind: "more", key: "m:sessions", path: SESSIONS_MORE_KEY, hidden, remote: 0, expanded, flat: true });
  }
}

export type { SidebarTab };
