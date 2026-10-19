import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { api, optional } from "../api/client";
import type { BenchmarkProvenance } from "../api/types";
import CommandPalette from "./CommandPalette";
import { BookIcon, ChevronRightIcon, GridIcon, LayersIcon, LogoMark, PlusIcon, PulseIcon, SearchIcon } from "./Icons";

/** Icon rail, breadcrumb bar and command palette: the frame every view sits in. */

const RAIL = [
  { to: "/", label: "Companies", icon: GridIcon, end: true },
  { to: "/portfolios", label: "Portfolio", icon: LayersIcon },
  { to: "/new", label: "New company", icon: PlusIcon },
];

const SECTION_LABEL: Record<string, string> = {
  "": "Companies",
  companies: "Companies",
  portfolios: "Portfolio",
  entities: "Timeline",
  new: "New company",
};

const BreadcrumbContext = createContext<(label: string | null) => void>(() => {});

/** Lets a page name itself in the breadcrumb trail without the shell fetching it. */
export function useBreadcrumb(label: string | null) {
  const setLeaf = useContext(BreadcrumbContext);
  useEffect(() => {
    setLeaf(label);
    return () => setLeaf(null);
  }, [label, setLeaf]);
}

function isMac() {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}

function StatusPill() {
  const [provenance, setProvenance] = useState<BenchmarkProvenance | null>(null);
  const [reachable, setReachable] = useState<boolean | null>(null);

  useEffect(() => {
    optional(api.benchmarkProvenance()).then((result) => {
      setProvenance(result);
      setReachable(result !== null);
    });
  }, []);

  const sourced = provenance?.is_edgar_sourced ?? false;
  const tone = reachable === false ? "chip-negative" : sourced ? "chip-positive" : "chip-caution";
  const text =
    reachable === false
      ? "API unreachable"
      : provenance === null
        ? "Checking"
        : sourced
          ? `SEC ${provenance.detail?.period ?? "XBRL"} · ${provenance.sector_count} sectors`
          : "Placeholder benchmarks";

  return (
    <span className={`chip ${tone} gap-1.5`} title="Where the SWOT benchmarks come from">
      <PulseIcon className="h-3 w-3" />
      {text}
    </span>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [leaf, setLeaf] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const section = useMemo(() => {
    const first = location.pathname.split("/")[1] ?? "";
    return SECTION_LABEL[first] ?? "Companies";
  }, [location.pathname]);

  const sectionHref = section === "Portfolio" ? "/portfolios" : "/";

  return (
    <BreadcrumbContext.Provider value={setLeaf}>
      <div className="min-h-screen md:pl-14">
        <nav
          aria-label="Sections"
          className="fixed inset-y-0 left-0 z-40 hidden w-14 flex-col items-center border-r border-edge bg-ink-soft/95 py-3 backdrop-blur-xl md:flex"
        >
          <Link to="/" aria-label="StrategySphere home" className="mb-4 rounded-lg">
            <LogoMark className="h-7 w-7" />
          </Link>

          <ul className="flex flex-1 flex-col items-center gap-1">
            {RAIL.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  title={label}
                  aria-label={label}
                  className={({ isActive }) =>
                    [
                      "group relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-200",
                      isActive
                        ? "bg-panel-3 text-accent before:absolute before:-left-3 before:h-5 before:w-[3px] before:rounded-r-full before:bg-accent"
                        : "text-slate-500 hover:bg-panel-2 hover:text-slate-200",
                    ].join(" ")
                  }
                >
                  <Icon />
                </NavLink>
              </li>
            ))}
          </ul>

          <a
            href="https://github.com/IshaanS0112/StrategySphere-AI/tree/main/docs"
            target="_blank"
            rel="noreferrer"
            title="Documentation"
            aria-label="Documentation"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-panel-2 hover:text-slate-200"
          >
            <BookIcon />
          </a>
        </nav>

        <header className="sticky top-0 z-30 border-b border-edge/80 bg-ink/85 backdrop-blur-xl">
          <div className="flex h-12 items-center gap-3 px-4 sm:px-6">
            <Link to="/" aria-label="StrategySphere home" className="md:hidden">
              <LogoMark className="h-6 w-6" />
            </Link>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <Link to={sectionHref} className="shrink-0 font-medium text-slate-400 transition-colors hover:text-slate-100">
                {section}
              </Link>
              {leaf ? (
                <>
                  <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                  <span className="truncate font-semibold text-slate-100">{leaf}</span>
                </>
              ) : null}
            </nav>

            <div className="ml-auto flex items-center gap-2.5">
              <span className="hidden sm:inline-flex">
                <StatusPill />
              </span>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="btn-ghost h-8 gap-2 px-2.5 text-slate-400"
                aria-label="Open command palette"
              >
                <SearchIcon className="h-3.5 w-3.5" />
                <span className="hidden text-2xs lg:inline">Jump to</span>
                <kbd className="hidden rounded border border-edge-strong px-1 text-2xs text-slate-500 lg:inline">
                  {isMac() ? "⌘" : "Ctrl "}K
                </kbd>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">{children}</main>

        <footer className="mx-auto max-w-[1400px] px-4 pb-10 sm:px-6">
          <p className="border-t border-edge/60 pt-4 text-2xs leading-relaxed text-slate-600">
            Every figure on every screen is computed before any language model is called. Benchmarks are built
            from SEC XBRL filings. The framework itself has been backtested and did not beat a revenue-growth
            baseline — <span className="text-slate-500">docs/validation_results.md</span>.
          </p>
        </footer>

        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      </div>
    </BreadcrumbContext.Provider>
  );
}
