import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { fits, wordsOf } from "../lib/find";

/**
 * How Settings is laid out, as in Prep: tabs, a search across all of them, and
 * rows with the words on the left and the control on the right. The same file
 * in Dash and Lingo, like settings.css.
 */

/** The tab that is open, or the words that are looked for instead. */
const Shown = createContext<{ tab: string; words: string[] }>({ tab: "", words: [] });
const InSection = createContext("");

export function SettingsTabs<T extends string>({
  tabs,
  tab,
  onTab,
  children,
}: {
  tabs: readonly (readonly [T, string])[];
  tab: T;
  onTab: (tab: T) => void;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const words = wordsOf(query);
  const finding = words.length > 0;

  const step = (e: KeyboardEvent<HTMLElement>) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const at = tabs.findIndex(([id]) => id === tab);
    const next = (at + by + tabs.length) % tabs.length;
    setQuery("");
    onTab(tabs[next][0]);
    e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <>
      <div className="set-head">
        <div className="set-tabs" role="tablist" aria-label="Settings" onKeyDown={step}>
          {tabs.map(([id, label]) => {
            const open = id === tab && !finding;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={open}
                tabIndex={id === tab ? 0 : -1}
                className="set-tab no-press"
                onClick={() => {
                  setQuery("");
                  onTab(id);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="set-find" role="search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            aria-label="Find a setting"
            placeholder="Find a setting"
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // First it empties the field; only then it means "back".
              if (e.key !== "Escape" || query === "") return;
              e.stopPropagation();
              setQuery("");
            }}
          />
          {query !== "" && (
            <button type="button" aria-label="Clear" title="Clear (Esc)" onClick={() => setQuery("")}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
        </div>
      </div>
      <Shown.Provider value={{ tab, words }}>
        <div key={finding ? "found" : tab} className={`set-body fx-appear${finding ? " is-found" : ""}`}>
          {children}
        </div>
      </Shown.Provider>
      <p className="set-none" role="status">
        No setting found for “{query.trim()}”.
      </p>
    </>
  );
}

export function Section({ tab, title, hint, children }: { tab: string; title: string; hint?: ReactNode; children: ReactNode }) {
  const shown = useContext(Shown);
  if (shown.words.length === 0 && shown.tab !== tab) return null;
  // While something is looked for, one without rows is hidden (settings.css).
  return (
    <section className="set-section">
      <h2>{title}</h2>
      {hint && shown.words.length === 0 && <p className="set-hint">{hint}</p>}
      <div className="set-panel">
        <InSection.Provider value={`${tab} ${title}`}>{children}</InSection.Provider>
      </div>
    </section>
  );
}

/** `find`: more words it is found by. `below`: goes under the row, over its whole width. */
export function Row({
  label,
  hint,
  find = "",
  below,
  children,
}: {
  label: string;
  hint?: ReactNode;
  find?: string;
  below?: ReactNode;
  children?: ReactNode;
}) {
  const { words } = useContext(Shown);
  const section = useContext(InSection);
  if (!fits(words, section, label, typeof hint === "string" ? hint : "", find)) return null;
  return (
    <div className="set-row">
      <div className="set-row__line">
        <div className="set-row__text">
          <div>{label}</div>
          {hint && <div className="set-hint">{hint}</div>}
        </div>
        {children && <div className="set-row__control">{children}</div>}
      </div>
      {below}
    </div>
  );
}

/** A setting with a layout of its own, found by the words in `find`. */
export function Block({ find, children }: { find: string; children: ReactNode }) {
  const { words } = useContext(Shown);
  const section = useContext(InSection);
  return fits(words, section, find) ? <div className="set-row">{children}</div> : null;
}

/** One of a few, side by side. */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="set-choice" role="radiogroup" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <input
      ref={field}
      className="set-num"
      type="number"
      inputMode="numeric"
      aria-label={label}
      min={min}
      max={max}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") field.current?.blur();
      }}
      onBlur={() => {
        const typed = draft.trim() === "" ? NaN : Math.round(Number(draft));
        const next = Number.isFinite(typed) ? Math.min(max, Math.max(min, typed)) : value;
        setDraft(String(next));
        if (next !== value) onChange(next);
      }}
    />
  );
}
