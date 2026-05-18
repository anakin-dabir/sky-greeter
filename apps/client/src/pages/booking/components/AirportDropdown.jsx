import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Fuse } from "@ui/utils";

export function AirportDropdown({ label, placeholder, value, onChange, hasError = false, errorText = "", className = "" }) {
  const [airports, setAirports] = useState([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const wrapperRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetch("/api/v1/pricing/airport-locations")
      .then(r => r.json())
      .then(d => setAirports(d?.data?.data || d?.data || d || []))
      .catch(() => setAirports([]));
  }, []);

  const getLabel = a => {
    if (!a) return "";
    const code = a.iata || a.icao;
    return code ? `${a.name} (${code})` : a.name;
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 180);
    return () => clearTimeout(t);
  }, [query]);

  const fuse = useMemo(
    () =>
      new Fuse(airports, {
        keys: ["name", "city", "iata"],
        threshold: 0.3,
      }),
    [airports]
  );

  const filtered = useMemo(() => (debouncedQuery === "" ? airports : fuse.search(debouncedQuery).map(r => r.item)), [debouncedQuery, fuse]);

  useEffect(() => {
    if (!isOpen) setQuery(getLabel(value));
  }, [value, isOpen]);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 56,
    overscan: 8,
  });

  useEffect(() => {
    if (isOpen && filtered.length > 0) rowVirtualizer.scrollToIndex(highlightedIndex, { align: "auto" });
  }, [highlightedIndex, isOpen, filtered.length]);

  const handleClose = () => setIsOpen(false);

  useEffect(() => {
    const handler = e => {
      const insideInput = inputRef.current && inputRef.current.contains(e.target);
      const insideDropdown = dropdownRef.current && dropdownRef.current.contains(e.target);

      if (!insideInput && !insideDropdown) {
        handleClose();
      }
    };

    document.addEventListener("pointerdown", handler);

    return () => {
      document.removeEventListener("pointerdown", handler);
    };
  }, []);

  const selectAirport = a => {
    onChange?.(a);
    setQuery(getLabel(a));
    setIsOpen(false);
  };

  const handleKeyDown = e => {
    if (!isOpen && ["ArrowDown", "ArrowUp"].includes(e.key)) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex(i => Math.min(i + 1, filtered.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(i => Math.max(i - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlightedIndex]) selectAirport(filtered[highlightedIndex]);
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const showDropdown = isOpen && (filtered.length > 0 || debouncedQuery !== "");

  return (
    <>
      <div className="w-full" ref={wrapperRef}>
        {label && <label className="block mb-1 text-sm font-medium text-gray-700">{label}</label>}

        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className={`w-full border px-3 py-3 text-sm rounded-xl focus:outline-none focus:ring-0 ${
              hasError ? "border-red-500 border-2" : "border-gray-200"
            } ${className} pr-10`}
            placeholder={placeholder}
            value={query}
            onFocus={() => {
              setIsOpen(true);
              setHighlightedIndex(0);
            }}
            onChange={e => {
              setQuery(e.target.value);
              setIsOpen(true);
              setHighlightedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />

          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />

          {showDropdown && (
            <div ref={dropdownRef} className="absolute z-20 mt-1 w-full rounded-xl overflow-hidden bg-white border border-gray-300 shadow-lg">
              <div
                className="leading-4 text-[#9CA3AF] bg-white text-sm cursor-default rounded-none p-3 mb-2"
                style={{
                  borderBottom: "1.5px dashed #9CA3AF",
                  borderImage: "repeating-linear-gradient(to right, #9CA3AF 0, #9CA3AF 8px, transparent 4px, transparent 15px) 1",
                }}
              >
                Select Airports
              </div>

              <div ref={scrollRef} className="max-h-60 overflow-auto">
                {filtered.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">No airports found</div>
                ) : (
                  <div className="relative w-full" style={{ height: rowVirtualizer.getTotalSize() }}>
                    {rowVirtualizer.getVirtualItems().map(row => {
                      const item = filtered[row.index];
                      const isActive = highlightedIndex === row.index;

                      return (
                        <div
                          key={item.iata + row.index}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => selectAirport(item)}
                          onMouseEnter={() => setHighlightedIndex(row.index)}
                          className={`absolute left-0 right-0 h-14 px-3 py-2 flex flex-col justify-center cursor-pointer hover:bg-(--color-primary-light) ${
                            isActive ? "bg-blue-100" : ""
                          }`}
                          style={{
                            transform: `translateY(${row.start}px)`,
                          }}
                        >
                          <span className="font-medium text-sm text-gray-900">
                            {item.name} ({item.iata ?? item.icao})
                          </span>
                          <span className="text-xs text-gray-500">
                            {item.city} | {item.country}
                          </span>

                          {value?.name === item?.name && <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black-heading" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {hasError && <p className="text-red-500 font-medium text-xs mt-1">{errorText}</p>}
      </div>
    </>
  );
}
