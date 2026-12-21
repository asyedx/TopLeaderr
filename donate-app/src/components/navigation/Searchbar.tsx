"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { searchUsers, UserSearchResult } from "@/app/actions/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="font-bold text-foreground">
        {text.slice(idx, idx + q.length)}
      </span>
      {text.slice(idx + q.length)}
    </>
  );
}

export default function Searchbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setActiveIndex(-1);
      setOpen(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await searchUsers(trimmed);
      if (!cancelled) {
        setResults(data);
        setActiveIndex(data.length > 0 ? 0 : -1);
        setOpen(true);
        setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Inline ghost autocomplete suggestion (when a result starts with the typed query)
  const topCandidate =
    activeIndex >= 0 && results[activeIndex]
      ? results[activeIndex]
      : results[0];
  const inlineSuggestion =
    query.length > 0 &&
    topCandidate &&
    topCandidate.username.toLowerCase().startsWith(query.toLowerCase()) &&
    topCandidate.username.length > query.length
      ? query + topCandidate.username.slice(query.length)
      : "";

  const navigateToUser = (user: UserSearchResult) => {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
    const path = user.creator
      ? `/creator/${encodeURIComponent(user.username)}`
      : `/user/${encodeURIComponent(user.username)}`;
    router.push(path);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (results.length > 0) {
        e.preventDefault();
        setOpen(true);
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === "ArrowUp") {
      if (results.length > 0) {
        e.preventDefault();
        setOpen(true);
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (
      (e.key === "Tab" ||
        (e.key === "ArrowRight" &&
          inputRef.current?.selectionStart === query.length)) &&
      inlineSuggestion
    ) {
      e.preventDefault();
      setQuery(inlineSuggestion);
    } else if (e.key === "Enter" && query.trim()) {
      e.preventDefault();
      const target =
        activeIndex >= 0 && results[activeIndex]
          ? results[activeIndex]
          : results[0];
      if (target) {
        navigateToUser(target);
      } else {
        setOpen(false);
        router.push(`/user/${encodeURIComponent(query.trim())}`);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative basis-[100%]">
      <div className="flex rounded-xl bg-greyscale-100 h-button-regular p-3 items-center">
        <MagnifyingGlassIcon
          className={`w-5 mr-2 shrink-0 transition-colors ${
            query ? "text-neutral-700" : "text-greyscale-200"
          }`}
        />
        <div className="relative flex basis-[100%] items-center overflow-hidden">
          {inlineSuggestion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center whitespace-pre text-greyscale-200 select-none"
            >
              <span className="invisible">{query}</span>
              <span>{inlineSuggestion.slice(query.length)}</span>
            </span>
          )}
          <input
            ref={inputRef}
            className="relative w-full focus:outline-none bg-transparent text-neutral-900 placeholder:text-greyscale-200"
            placeholder="Search users or creators..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="both"
          />
        </div>
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="ml-2 text-neutral-500 hover:text-neutral-900 shrink-0"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1 z-40 rounded-xl border border-border bg-background shadow-lg overflow-hidden">
          {loading ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              Searching...
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">
              No users found
            </div>
          ) : (
            <ul role="listbox">
              {results.map((u, idx) => (
                <li key={u.id} role="option" aria-selected={idx === activeIndex}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => navigateToUser(u)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                      idx === activeIndex
                        ? "bg-secondary"
                        : "hover:bg-secondary/60"
                    }`}
                  >
                    <Avatar className="h-7 w-7">
                      {u.avatar && (
                        <AvatarImage src={u.avatar} alt={u.username} />
                      )}
                      <AvatarFallback>
                        {u.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground">
                      {highlightMatch(u.username, query)}
                    </span>
                    {u.creator && (
                      <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                        Creator
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
