import { useEffect, useState } from "react";
import { Autocomplete as HeroUiAutocomplete, AutocompleteItem } from "@heroui/react";

export function Autocomplete() {
  const [airports, setAirports] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, selectedSet] = useState("");

  // Load once
  useEffect(() => {
    fetch("/public/airports/US.json")
      .then(res => res.json())
      .then(data => {
        const items = data
          .filter(a => a.iata?.length === 3)
          .map(a => ({
            key: a.iata || a.icao || a.name,
            name: a.name,
            city: a.city,
            country: a.country,
            iata: a.iata,
            icao: a.icao,
          }));
        setAirports(items);
        setFiltered(items);
      })
      .finally(() => setLoading(false));
  }, []);


  // Filter locally
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (!q) return setFiltered(airports);
    const f = airports.filter(a => a.iata?.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.city?.toLowerCase().includes(q));
    setFiltered(f);
  }, [query, airports]);

  return (
    <HeroUiAutocomplete
      className="max-w-xs"
      inputValue={query}
      // isLoading={loading}
      items={filtered}
      selectedKey={selected}
      onSelectionChange={key => {
        selectedSet(key);
        setQuery(key);
      }}
      label="Select Airport"
      placeholder="Type to search..."
      variant="bordered"
      isVirtualized
      onInputChange={setQuery}
      itemHeight={52}
    >
      {a => (
        <AutocompleteItem key={a.name}>
          {a.iata ? `${a.iata} — ${a.name}` : a.name}
          <div className="text-xs text-foreground-500">
            {a.city ? `${a.city}, ` : ""}
            {a.country}
          </div>
        </AutocompleteItem>
      )}
    </HeroUiAutocomplete>
  );
}
