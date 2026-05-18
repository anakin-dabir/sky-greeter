import { City, Country, State } from "country-state-city";

function normalizeText(value) {
  return String(value || "").trim();
}

function sortByLabel(items, key) {
  return [...items].sort((a, b) => a[key].localeCompare(b[key]));
}

export function getAirportCountries() {
  return sortByLabel(
    Country.getAllCountries()
      .map(({ name, isoCode }) => ({
        country: normalizeText(name),
        countryCode: normalizeText(isoCode),
      }))
      .filter(item => item.country && item.countryCode),
    "country"
  );
}

export function getAirportStates(country) {
  const countryCode = normalizeText(country).toUpperCase();
  if (!countryCode) return [];

  return sortByLabel(
    State.getStatesOfCountry(countryCode)
      .map(({ name, isoCode }) => ({
        state: normalizeText(name),
        stateCode: normalizeText(isoCode),
      }))
      .filter(item => item.state && item.stateCode),
    "state"
  );
}

export function getAirportCities(country, state) {
  const countryCode = normalizeText(country).toUpperCase();
  const stateCode = normalizeText(state).toUpperCase();
  if (!countryCode || !stateCode) return [];

  const seen = new Set();

  return sortByLabel(
    City.getCitiesOfState(countryCode, stateCode)
      .map(({ name }) => ({ city: normalizeText(name) }))
      .filter(item => {
        if (!item.city) return false;
        const dedupeKey = item.city.toLowerCase();
        if (seen.has(dedupeKey)) return false;
        seen.add(dedupeKey);
        return true;
      }),
    "city"
  );
}
