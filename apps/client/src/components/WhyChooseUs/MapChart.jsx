import React from "react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const activeMarkers = [
  {
    name: "Headquarters",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/us.svg",
    coordinates: [-96.99, 30.73],
    address: "USA",
  },
  {
    name: "Office",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/gb.svg",
    coordinates: [-0.1278, 51.5074],
    address: "UK",
  },
  {
    name: "Office",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/et.svg",
    coordinates: [38.7578, 8.9806],
    address: "Ethiopia",
  },
  {
    name: "Office",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/et.svg",
    coordinates: [55.2708, 25.2048],
    address: "Dubai",
  },
  {
    name: "Office",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/et.svg",
    coordinates: [-6.2603, 53.3498],
    address: "Ireland",
  },
  {
    name: "Office",
    flag: "https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.5.0/flags/4x3/et.svg",
    coordinates: [13.4050, 52.5200],
    address: "Germany",
  },
];

const secondaryMarkers = [
  // --- NORTH AMERICA ---
  { coordinates: [-122.4194, 37.7749] },
  { coordinates: [-118.2437, 34.0522] }, // West Coast
  { coordinates: [-123.1207, 49.2827] },
  { coordinates: [-117.1611, 32.7157] },
  { coordinates: [-104.9903, 39.7392] },
  { coordinates: [-112.074, 33.4484] }, // Mountain
  { coordinates: [-96.797, 32.7767] },
  { coordinates: [-95.3698, 29.7604] }, // South/Texas
  { coordinates: [-87.6298, 41.8781] },
  { coordinates: [-90.0715, 29.9511] }, // Mid/Delta
  { coordinates: [-74.006, 40.7128] },
  { coordinates: [-77.0369, 38.9072] }, // NE Corridor
  { coordinates: [-71.0589, 42.3601] },
  { coordinates: [-80.1918, 25.7617] }, // East Coast
  { coordinates: [-79.3832, 43.6532] },
  { coordinates: [-73.5673, 45.5017] }, // Canada
  { coordinates: [-99.1332, 19.4326] },
  { coordinates: [-103.3496, 20.6597] }, // Mexico

  // --- SOUTH AMERICA ---
  // Brazil (south + northeast + interior)
  { coordinates: [-49.2733, -25.4284] }, // Curitiba, Brazil
  { coordinates: [-51.2177, -30.0346] }, // Porto Alegre, Brazil
  { coordinates: [-38.5014, -12.9714] }, // Salvador, Brazil
  { coordinates: [-38.5267, -3.7319] },  // Fortaleza, Brazil
  { coordinates: [-60.6733, 2.8235] },   // Boa Vista, Brazil (north)

  // Colombia / Venezuela (more north spread)
  { coordinates: [-75.5812, 6.2442] },   // Medellín, Colombia
  { coordinates: [-74.0721, 4.7110] },   // (you already have Bogotá)
  { coordinates: [-68.1193, -16.4897] }, // (you already have La Paz)

  // Ecuador / Peru / Bolivia / Paraguay
  { coordinates: [-79.8891, -2.1700] },  // Guayaquil, Ecuador
  { coordinates: [-71.5375, -16.4090] }, // Arequipa, Peru
  { coordinates: [-63.1821, -17.7833] }, // Santa Cruz, Bolivia
  { coordinates: [-57.5759, -25.2637] }, // Asunción, Paraguay

  // Chile / Argentina (more depth)
  { coordinates: [-71.6127, -33.0472] }, // Valparaíso, Chile
  { coordinates: [-68.8458, -32.8895] }, // Mendoza, Argentina
  { coordinates: [-71.3082, -41.1335] }, // Bariloche, Argentina

  // --- EUROPE ---
  { coordinates: [-0.1278, 51.5074] },
  { coordinates: [2.3522, 48.8566] }, // West
  { coordinates: [13.405, 52.52] },
  { coordinates: [4.8952, 52.3702] }, // Central
  { coordinates: [12.4964, 41.9028] },
  { coordinates: [-3.7038, 40.4168] }, // South
  { coordinates: [18.0686, 59.3293] },
  { coordinates: [24.9384, 60.1699] }, // North
  { coordinates: [30.5234, 50.4501] },
  { coordinates: [37.6173, 55.7558] }, // East

  // --- AFRICA ---
  { coordinates: [31.2357, 30.0444] }, // Cairo
  { coordinates: [32.5342, 15.5881] }, // Khartoum
  { coordinates: [3.0588, 36.7538] }, // Algiers
  { coordinates: [10.1815, 36.8065] }, // Tunis
  { coordinates: [-7.5898, 33.5731] }, // Casablanca
  { coordinates: [13.1913, 32.8872] }, // Tripoli

  // West Africa (The High-Density Cluster)
  { coordinates: [3.3792, 6.5244] }, // Lagos
  { coordinates: [3.9167, 7.3775] }, // Ibadan
  { coordinates: [-4.0083, 5.36] }, // Abidjan
  { coordinates: [8.5167, 12.0] }, // Kano

  // Central & East Africa
  { coordinates: [15.315, -4.3297] }, // Kinshasa
  { coordinates: [11.5021, 3.848] }, // Yaounde
  { coordinates: [36.8219, -1.2921] }, // Nairobi
  { coordinates: [38.7578, 8.9806] }, // Addis Ababa
  { coordinates: [39.2083, -6.7924] }, // Dar es Salaam
  { coordinates: [32.5825, 0.3476] }, // Kampala
  { coordinates: [45.3182, 2.0469] }, // Mogadishu

  // Southern Africa
  { coordinates: [28.0473, -26.2041] }, // Johannesburg
  { coordinates: [18.4241, -33.9249] }, // Cape Town
  { coordinates: [32.5732, -25.9692] }, // Maputo
  { coordinates: [28.2833, -15.4167] }, // Lusaka
  { coordinates: [31.05, -17.8252] }, // Harare
  { coordinates: [13.2344, -8.8383] }, // Luanda

  // --- MORE SOUTHERN AFRICA (extra density) ---
  { coordinates: [18.4904, -22.9576] }, // Windhoek, Namibia
  { coordinates: [25.9231, -24.6282] }, // Gaborone, Botswana
  { coordinates: [27.4799, -25.7479] }, // Pretoria, South Africa
  { coordinates: [31.0218, -29.8587] }, // Durban, South Africa
  { coordinates: [25.7479, -28.7700] }, // Bloemfontein, South Africa
  { coordinates: [27.8546, -26.1076] }, // Vereeniging (near Johannesburg)
  { coordinates: [32.5860, -27.7703] }, // Richards Bay, South Africa
  { coordinates: [25.6060, -33.9608] }, // Gqeberha / Port Elizabeth, South Africa
  { coordinates: [27.9944, -33.0153] }, // East London, South Africa
  { coordinates: [23.9043, -29.6644] }, // Kimberley, South Africa

  { coordinates: [28.2293, -25.6700] }, // Mbabane, Eswatini
  { coordinates: [27.5080, -29.3148] }, // Maseru, Lesotho

  { coordinates: [17.0658, -22.5597] }, // Swakopmund, Namibia (coastal)
  { coordinates: [14.5053, -22.9576] }, // Walvis Bay, Namibia (port)

  // Indian Ocean / nearby islands (still “south” presence)
  { coordinates: [57.5522, -20.3484] }, // Port Louis, Mauritius
  { coordinates: [55.4540, -20.8821] }, // Saint-Denis, Réunion
  { coordinates: [47.5079, -18.8792] }, // Antananarivo, Madagascar


  // --- ASIA ---
  { coordinates: [77.209, 28.6139] },
  { coordinates: [72.8777, 19.076] }, // India
  { coordinates: [121.4737, 31.2304] },
  { coordinates: [116.4074, 39.9042] }, // China
  { coordinates: [114.1694, 22.3193] },
  { coordinates: [103.8198, 1.3521] }, // SE Asia
  { coordinates: [139.6503, 35.6762] },
  { coordinates: [126.978, 37.5665] }, // East Asia
  { coordinates: [100.5018, 13.7563] },
  { coordinates: [120.9842, 14.5995] }, // SE Asia Islands
  { coordinates: [55.2708, 25.2048] },
  { coordinates: [46.6753, 24.7136] }, // Middle East

  // --- OCEANIA ---
  { coordinates: [151.2093, -33.8688] },
  { coordinates: [144.9631, -37.8136] }, // Australia East
  { coordinates: [115.8605, -31.9505] },
  { coordinates: [174.7633, -36.8485] }, // Perth/NZ
];

const PinMarker = ({
  size = 28,
  color = "#47b0f3",
  stroke = "#ffffff",
  strokeWidth = 2,
}) => {
  // viewBox is 24x24, so scale size accordingly
  const s = size / 24;

  return (
    <g transform={`translate(${-12 * s}, ${-24 * s}) scale(${s})`}>
      {/* subtle shadow */}
      <ellipse cx="12" cy="23" rx="5" ry="2.2" fill="#000" opacity="0.12" />

      {/* pin body */}
      <path
        d="M12 2c-3.86 0-7 3.14-7 7 0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7z"
        fill={color}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />

      {/* inner dot */}
      <circle cx="12" cy="9" r="2.8" fill="#fff" opacity="0.95" />

      {/* tiny center dot (optional, gives “GPS” vibe) */}
      <circle cx="12" cy="9" r="1.2" fill={color} opacity="0.9" />
    </g>
  );
};

const SvgLabel = ({
  title,
  y = -75,        // distance above the marker point
  width = 140,
  height = 34,
}) => {
  const x = -width / 2;

  return (
    <g transform={`translate(0, ${y})`}>
      {/* shadow */}
      <filter id="labelShadow" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.15" />
      </filter>

      {/* box */}
      <rect
        x={x}
        y={-height}
        width={width}
        height={height}
        rx="16"
        ry="16"
        fill="#fff"
        stroke="#e5e7eb"
        filter="url(#labelShadow)"
      />

      {/* text */}
      <text
        x="0"
        y={-height / 2 + 5}
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        letterSpacing="1"
        fill="#1f2937"
      >
        {String(title || "").toUpperCase()}
      </text>

      {/* tail */}
      <path
        d={`M -6 ${0} L 0 ${6} L 6 ${0} Z`}
        fill="#fff"
        stroke="#e5e7eb"
      />
    </g>
  );
};


export function MapChart() {
  return (
    <div className="w-full bg-white">
      <ComposableMap style={{ width: "100%" }} width="850" projectionConfig={{ scale: 190 }} viewBox="0 0 850 500" className="w-full h-auto">
        <defs>
          <pattern id="dotPattern" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#94a3b8" />
          </pattern>

          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies
              .filter(geo => geo.properties.name !== "Antarctica")
              .map(geo => <Geography key={geo.rsmKey} geography={geo} fill="url(#dotPattern)" stroke="none" />)
          }
        </Geographies>

        {secondaryMarkers.map((marker, index) => (
          <Marker key={index} coordinates={marker.coordinates}>
            <circle r="14" fill="#47b0f3" fillOpacity="0.15" filter="url(#glow)" />
            <circle r="6" fill="#47b0f3" stroke="#fff" strokeWidth="1" />
          </Marker>
        ))}

        {activeMarkers.map((activeMarker, idx) => {
          const isHQ = activeMarker.name?.toLowerCase().includes("head");

          return (
            <Marker key={idx} coordinates={activeMarker.coordinates}>
              {/* optional pulse/glow */}
              <circle r="16" fill="#47b0f3" fillOpacity="0.12" filter="url(#glow)" />

              {/* GPS pin */}
              <PinMarker
                size={34}
                color={isHQ ? "#e90e0eff" : "#f60000ff"}
              />

              {/* your label */}
              <SvgLabel title={activeMarker.name} y={-20} width={160} height={36} />

            </Marker>
          );
        })}

      </ComposableMap>
    </div>
  );
}
