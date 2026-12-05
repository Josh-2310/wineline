"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface UseProgressiveListOptions<T> {
  initialItems: T[];
  totalCount: number;
  batchSize: number;
  fetchUrl: string;
  initialOffset?: number;
  urgent?: boolean;
}

function buildInitialSlots<T>(
  initialItems: T[],
  totalCount: number,
  initialOffset: number
): Array<T | undefined> {
  const len = Math.max(totalCount, initialOffset + initialItems.length);
  const arr = new Array<T | undefined>(len);
  for (let i = 0; i < initialItems.length; i++) {
    arr[initialOffset + i] = initialItems[i];
  }
  return arr;
}

export function useProgressiveList<T extends { id: string }>({
  initialItems,
  totalCount,
  batchSize,
  fetchUrl,
  initialOffset = 0,
  urgent = false,
}: UseProgressiveListOptions<T>) {
  const [slots, setSlots] = useState<Array<T | undefined>>(() =>
    buildInitialSlots(initialItems, totalCount, initialOffset)
  );
  const [prepended, setPrepended] = useState<T[]>([]);
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());
  const inFlightOffsets = useRef<Set<number>>(new Set());
  const failedAttempts = useRef<Map<number, number>>(new Map());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const dropFailedChunk = useCallback(
    (aligned: number) => {
      if (!mountedRef.current) return;
      setSlots((prev) => prev.filter((_, idx) => idx < aligned || idx >= aligned + batchSize || prev[idx] !== undefined));
    },
    [batchSize]
  );

  const fetchBatchAt = useCallback(
    async (offset: number, signal?: AbortSignal) => {
      const aligned = Math.floor(offset / batchSize) * batchSize;
      if (inFlightOffsets.current.has(aligned)) return;
      inFlightOffsets.current.add(aligned);

      try {
        const sep = fetchUrl.includes("?") ? "&" : "?";
        const res = await fetch(
          `${fetchUrl}${sep}offset=${aligned}&limit=${batchSize}`,
          { signal }
        );
        if (!res.ok) {
          const tries = (failedAttempts.current.get(aligned) ?? 0) + 1;
          failedAttempts.current.set(aligned, tries);
          if (tries >= 2) dropFailedChunk(aligned);
          return;
        }
        const body = (await res.json()) as { items?: T[]; total?: number };
        const fetched = body.items ?? [];
        if (!mountedRef.current) return;
        failedAttempts.current.delete(aligned);

        setSlots((prev) => {
          const targetLen =
            typeof body.total === "number"
              ? Math.min(prev.length, Math.max(body.total, aligned + fetched.length))
              : prev.length;
          const next = prev.slice(0, targetLen);
          for (let i = 0; i < fetched.length; i++) {
            if (aligned + i < next.length) {
              next[aligned + i] = fetched[i];
            }
          }
          if (fetched.length < batchSize && aligned + fetched.length < next.length) {
            return next.slice(0, aligned + fetched.length);
          }
          return next;
        });
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        const tries = (failedAttempts.current.get(aligned) ?? 0) + 1;
        failedAttempts.current.set(aligned, tries);
        if (tries >= 2) dropFailedChunk(aligned);
      } finally {
        inFlightOffsets.current.delete(aligned);
      }
    },
    [batchSize, fetchUrl, dropFailedChunk]
  );

  const firstMissingIndex = useMemo(
    () => slots.findIndex((entry) => entry === undefined),
    [slots]
  );
  const allLoaded = firstMissingIndex === -1;

  // Background progressive loader: waits for current page to settle, then loads one batch at a time
  useEffect(() => {
    if (allLoaded) return;
    const controller = new AbortController();
    const delay = urgent ? 20 : 350;

    const timer = setTimeout(() => {
      fetchBatchAt(firstMissingIndex, controller.signal);
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [allLoaded, firstMissingIndex, fetchBatchAt, urgent]);

  const ensureRangeLoaded = useCallback(
    (startIndex: number, endIndex: number) => {
      if (allLoaded) return;
      const slotStart = Math.max(0, startIndex - prepended.length);
      const slotEnd = Math.min(slots.length, Math.max(0, endIndex - prepended.length));
      for (let i = slotStart; i < slotEnd; i++) {
        if (slots[i] === undefined) {
          fetchBatchAt(i);
          break;
        }
      }
    },
    [allLoaded, prepended.length, slots, fetchBatchAt]
  );

  const isRangeReady = useCallback(
    (startIndex: number, endIndex: number): boolean => {
      if (allLoaded) return true;
      const slotStart = Math.max(0, startIndex - prepended.length);
      const slotEnd = Math.min(slots.length, Math.max(0, endIndex - prepended.length));
      for (let i = slotStart; i < slotEnd; i++) {
        if (slots[i] === undefined) return false;
      }
      return true;
    },
    [allLoaded, prepended.length, slots]
  );

  const getUnfilteredSlice = useCallback(
    (startIndex: number, endIndex: number): T[] => {
      const combined: Array<T | undefined> = [...prepended, ...slots];
      const result: T[] = [];
      const seen = new Set<string>();
      for (let i = startIndex; i < Math.min(endIndex, combined.length); i++) {
        const item = combined[i];
        if (item && !removedIds.has(item.id) && !seen.has(item.id)) {
          seen.add(item.id);
          result.push(item);
        }
      }
      return result;
    },
    [prepended, slots, removedIds]
  );

  const loadedItems = useMemo(() => {
    const seen = new Set<string>();
    const out: T[] = [];
    for (const item of prepended) {
      if (!removedIds.has(item.id) && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
    for (const item of slots) {
      if (item && !removedIds.has(item.id) && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [prepended, slots, removedIds]);

  const effectiveTotal = Math.max(
    loadedItems.length,
    prepended.length + slots.length - removedIds.size
  );

  const prependItem = useCallback((item: T) => {
    setPrepended((prev) => [item, ...prev]);
  }, []);

  const updateItem = useCallback((id: string, updater: (prev: T) => T) => {
    setPrepended((prev) => prev.map((it) => (it.id === id ? updater(it) : it)));
    setSlots((prev) =>
      prev.map((it) => (it && it.id === id ? updater(it) : it))
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setRemovedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  return {
    loadedItems,
    allLoaded,
    backgroundLoading: !allLoaded,
    totalCount: effectiveTotal,
    ensureRangeLoaded,
    isRangeReady,
    getUnfilteredSlice,
    prependItem,
    updateItem,
    removeItem,
  };
}
