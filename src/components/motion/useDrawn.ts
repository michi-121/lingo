import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * How many rows of a long list to draw: a first page, and another whenever its
 * end comes near. Hundreds at once hold the window for a tenth of a second.
 *
 * `end` goes on an empty element after the list, in the box that scrolls. A
 * new `scene` (another filter or search) starts from the first page again.
 */
export function useDrawn(
  total: number,
  scene: string,
  page = 50,
): { drawn: number; end: RefObject<HTMLDivElement> } {
  const [at, setAt] = useState({ scene, drawn: page });
  const drawn = at.scene === scene ? at.drawn : page;
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = end.current;
    if (!el || drawn >= total) return;
    const watch = new IntersectionObserver(
      (seen) => {
        if (seen.some((s) => s.isIntersecting)) setAt({ scene, drawn: drawn + page });
      },
      { root: el.parentElement, rootMargin: "0px 0px 800px 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [drawn, total, scene, page]);

  return { drawn, end };
}
