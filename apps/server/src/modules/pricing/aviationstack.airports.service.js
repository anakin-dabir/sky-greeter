const AVIATIONSTACK_BASE_URL = (process.env.AVIATIONSTACK_BASE_URL || "https://api.aviationstack.com/v1").replace(/\/+$/, "");
const AVIATIONSTACK_API_KEY = process.env.AVIATIONSTACK_API_KEY;
const PAGE_SIZE = 100;
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

let airportCache = {
  fetchedAt: 0,
  data: [],
  pending: null,
};

const normalizeText = value => String(value || "").trim();

const normalizeAirport = airport => {
  const name = normalizeText(airport?.airport_name || airport?.airportName || airport?.name);
  const city = normalizeText(airport?.city_name || airport?.city || airport?.municipality || "");
  const country = normalizeText(airport?.country_name || airport?.country || airport?.country_iso2 || "");
  const iata = normalizeText(airport?.iata_code || airport?.iata);
  const icao = normalizeText(airport?.icao_code || airport?.icao);

  return {
    name,
    city,
    country,
    iata: iata || null,
    icao: icao || null,
    lat: airport?.latitude ?? airport?.lat ?? null,
    lon: airport?.longitude ?? airport?.lon ?? null,
    timezone: airport?.timezone || airport?.gmt || null,
    phoneNumber: airport?.phone_number || airport?.phoneNumber || null,
  };
};

async function fetchAirportPage(offset = 0) {
  if (!AVIATIONSTACK_API_KEY) {
    throw new Error("AVIATIONSTACK_API_KEY is not configured");
  }

  const url = new URL(`${AVIATIONSTACK_BASE_URL}/airports`);
  url.searchParams.set("access_key", AVIATIONSTACK_API_KEY);
  url.searchParams.set("limit", String(PAGE_SIZE));
  url.searchParams.set("offset", String(offset));
  const safeUrl = `${AVIATIONSTACK_BASE_URL}/airports?limit=${PAGE_SIZE}&offset=${offset}`;
  console.log("[aviationstack] fetching airports page", { offset, limit: PAGE_SIZE, url: safeUrl });

  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.log("[aviationstack] request failed", {
      offset,
      status: response.status,
      statusText: response.statusText,
      bodyPreview: text?.slice(0, 500) || "",
    });
    throw new Error(`AviationStack airports request failed with ${response.status}: ${text || response.statusText}`);
  }

  const body = await response.json();
  const pageData = Array.isArray(body?.data) ? body.data : [];
  console.log("[aviationstack] raw page response", {
    offset,
    count: pageData.length,
    pagination: body?.pagination || null,
    firstItem: pageData[0] || null,
  });
  if (body?.error?.message) {
    throw new Error(body.error.message);
  }

  return body;
}

export async function getCachedAviationStackAirports() {
  const now = Date.now();
  if (airportCache.data.length && now - airportCache.fetchedAt < CACHE_TTL_MS) {
    console.log("[aviationstack] cache hit", {
      airports: airportCache.data.length,
      ageMs: now - airportCache.fetchedAt,
      ttlMs: CACHE_TTL_MS,
    });
    return airportCache.data;
  }

  if (airportCache.pending) {
    console.log("[aviationstack] waiting for in-flight fetch");
    return airportCache.pending;
  }

  airportCache.pending = (async () => {
    const airports = [];
    let offset = 0;
    let total = Number.POSITIVE_INFINITY;

    while (offset < total) {
      const body = await fetchAirportPage(offset);
      const pageData = Array.isArray(body?.data) ? body.data : [];
      const pagination = body?.pagination || {};

      airports.push(...pageData.map(normalizeAirport).filter(item => item.name));

      const pageCount = Number(pagination.count ?? pageData.length ?? 0);
      total = Number(pagination.total ?? airports.length);

      if (!pageCount || pageData.length === 0) break;
      offset += pageCount;

      if (airports.length >= total) break;
    }

    console.log("[aviationstack] normalized airports complete", {
      totalNormalized: airports.length,
    });

    airportCache = {
      fetchedAt: Date.now(),
      data: airports,
      pending: null,
    };

    return airports;
  })();

  try {
    return await airportCache.pending;
  } finally {
    airportCache.pending = null;
  }
}
