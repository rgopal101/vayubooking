import { useState, useEffect, useRef, useCallback } from "react";
import { airport_search } from "@/api/Index";
export interface Airport {
  id: number;
  airport_name: string;
  city_name: string;
  country_name: string;
  iata_code: string;
  icao_code: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
}

export function useAirportSearch(query: string, enabled: boolean = true) {
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

 const search = useCallback(async (q: string) => {
  if (q.length < 1) {
    setResults([]);
    return;
  }

  // cancel previous request
  if (abortRef.current) {
    abortRef.current.abort();
  }

  abortRef.current = new AbortController();

  setLoading(true);

  try {
    const res = await fetch(
      `${airport_search}?query=${encodeURIComponent(q)}&limit=15`,
      {
        signal: abortRef.current.signal,
      }
    );

    const result = await res.json();
    setResults(result.data || []);

  } catch (err: any) {

    if (err?.name !== "AbortError") {
      console.error(
        "Airport search error:",
        err
      );

      setResults([]);
    }

  } finally {
    setLoading(false);
  }

}, []);

  useEffect(() => {
    if (!enabled) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 1) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(() => {
      search(query);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, enabled, search]);

  return { results, loading };
}
