import { TouchableOpacity, View } from "react-native";
import { DropdownModal } from "./DropdownModal";
import { AppText, AppTextInput } from "./StyledText";
import { FlashList, FlashListRef } from "@shopify/flash-list";
import { useEffect, useMemo, useRef, useState } from "react";
import { BASE_URL } from "@/constants";
import Fuse from "fuse.js";
import { Airport } from "@/types";

export function AirportSelect({ airportDropdown, setSelectedAirport }) {
  const [airports, setAirports] = useState([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    fetch(BASE_URL.AIRPORT("US"))
      .then(res => res.json())
      .then(data => {
        setAirports(data);
      })
      .catch(err => console.error("Error fetching airports:", err));
  }, []);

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
  const flashListRef = useRef<FlashListRef<Airport>>(null);
  useEffect(() => {
    if (debouncedQuery === "" && flashListRef.current) {
      setTimeout(() => {
        flashListRef.current?.scrollToIndex({
          index: 0,
          animated: false,
        });
      }, 0);
    }
  }, [debouncedQuery]);

  return (
    <DropdownModal state={airportDropdown}>
      <View
        style={{
          backgroundColor: "white",
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "#E2E8F0",
          padding: 10,
          height: 300,
          maxHeight: 300,
        }}
      >
        <AppTextInput
          placeholder="Search Airports"
          placeholderTextColor="gray"
          value={query}
          onChangeText={setQuery}
          style={{
            borderWidth: 1,
            borderColor: "#CBD5E1",
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 8,
            marginBottom: 8,
            color: "#000000",
          }}
        />
        <View
          style={{
            maxHeight: 240,
            minHeight: 240,
            flex: 1,
          }}
        >
          <FlashList
            ref={flashListRef}
            data={filtered}
            ListEmptyComponent={<AppText style={{ padding: 4, fontSize: 13, color: "gray" }}>No Airports Found</AppText>}
            keyExtractor={item => item.iata || item.name}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{ paddingVertical: 10, paddingHorizontal: 6 }}
                onPress={() => {
                  setSelectedAirport(item);
                  airportDropdown.close();
                }}
              >
                <AppText style={{ color: "#0F172A", fontSize: 14, fontWeight: "600" }}>
                  {item.name} ({item.iata})
                </AppText>
                <AppText style={{ color: "#64748B", fontSize: 12 }}>
                  {item.city} | {item.country || "US"}
                </AppText>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </DropdownModal>
  );
}
