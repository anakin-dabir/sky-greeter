import "../config/env.config.js";
import mongoose from "mongoose";
import dayjs from "dayjs";
import { AnalyticsModel } from "../models/index.js";

const MONGO_URI = process.env.MONGO;

const CONCIERGE_ID = "68f7eb099801eee7110d4d2d";
const CUSTOMER_ID = "690ce1332dd582e553b30772";
const ADMIN_KEY = "ADMIN";

const TYPES = {
  USER: "USER",
  ADMIN: "ADMIN",
  AIRPORT: "AIRPORT",
  SERVICE: "SERVICE",
};

// --- 1. Define Dummy Data Sources ---
const AIRPORTS = [
  { code: "DXB", name: "Dubai International" },
  { code: "LHR", name: "London Heathrow" },
  { code: "JFK", name: "John F. Kennedy" },
  { code: "SIN", name: "Singapore Changi" },
  { code: "IST", name: "Istanbul Airport" },
  { code: "CDG", name: "Charles de Gaulle" },
  { code: "HND", name: "Tokyo Haneda" },
];

const SERVICES = [
  { id: "srv_meet", name: "Meet & Greet" },
  { id: "srv_porter", name: "Baggage Porter" },
  { id: "srv_limo", name: "Limo Transfer" },
  { id: "srv_lounge", name: "Lounge Access" },
  { id: "srv_tarmac", name: "Tarmac Transfer" },
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

const seedAnalytics = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected.");

    console.log("Cleaning old data...");
    // Clean specific users AND all airport/service data to avoid duplicates
    await AnalyticsModel.deleteMany({
      $or: [{ key: { $in: [CONCIERGE_ID, CUSTOMER_ID, ADMIN_KEY] } }, { type: { $in: [TYPES.AIRPORT, TYPES.SERVICE] } }],
    });

    const operations = [];

    // --- 2. Initialize Accumulators ---

    // Main Actors
    const totals = {
      admin: { revenue: 0, gmv: 0, count: 0 },
      concierge: { earnings: 0, count: 0, ratingSum: 0, ratingCount: 0 },
      customer: { spent: 0, count: 0, ratingSum: 0, ratingCount: 0 },
    };

    // Maps for Airports and Services (Key -> Stats Object)
    const airportMap = {};
    AIRPORTS.forEach(a => {
      airportMap[a.code] = {
        revenue: 0,
        gmv: 0,
        count: 0,
        meta: { name: a.name },
      };
    });

    const serviceMap = {};
    SERVICES.forEach(s => {
      serviceMap[s.id] = {
        count: 0,
        meta: { name: s.name },
      };
    });

    console.log("Generating Monthly Data...");

    for (let month = 0; month < 12; month++) {
      const currentPeriod = dayjs().year(2025).month(month).startOf("month").format("YYYY-MM");
      const growthFactor = 1 + month * 0.1;

      // Random bookings for this month
      const numBookings = randomInt(5 * growthFactor, 20 * growthFactor); // Increased slightly for better data distribution

      // Monthly Accumulators for Actors
      let m_admin = { revenue: 0, gmv: 0, count: 0 };
      let m_concierge = { earnings: 0, count: 0, ratingSum: 0, ratingCount: 0 };
      let m_customer = { spent: 0, count: 0, ratingSum: 0, ratingCount: 0 };

      for (let i = 0; i < numBookings; i++) {
        // --- 3. Booking Logic ---
        const tripGMV = randomInt(100, 500);
        const platformFee = tripGMV * 0.15;
        const conciergeEarn = tripGMV - platformFee;
        const rating = Math.random() > 0.3 ? 5 : 4;

        // A. Pick Random Airport & Service for this specific booking
        const rndAirport = AIRPORTS[randomInt(0, AIRPORTS.length - 1)];
        const rndService = SERVICES[randomInt(0, SERVICES.length - 1)];

        // B. Update Airport Stats (Accumulate globally)
        airportMap[rndAirport.code].count += 1;
        airportMap[rndAirport.code].gmv += tripGMV;
        airportMap[rndAirport.code].revenue += platformFee;

        // C. Update Service Stats (Accumulate globally)
        serviceMap[rndService.id].count += 1;

        // D. Update Actor Stats (Monthly)
        m_admin.gmv += tripGMV;
        m_admin.revenue += platformFee;
        m_admin.count += 1;

        m_concierge.earnings += conciergeEarn;
        m_concierge.count += 1;
        m_concierge.ratingSum += rating;
        m_concierge.ratingCount += 1;

        m_customer.spent += tripGMV;
        m_customer.count += 1;
        m_customer.ratingSum += rating;
        m_customer.ratingCount += 1;
      }

      // Add Monthly Actor Stats to Global Actor Totals
      totals.admin.gmv += m_admin.gmv;
      totals.admin.revenue += m_admin.revenue;
      totals.admin.count += m_admin.count;

      totals.concierge.earnings += m_concierge.earnings;
      totals.concierge.count += m_concierge.count;
      totals.concierge.ratingSum += m_concierge.ratingSum;
      totals.concierge.ratingCount += m_concierge.ratingCount;

      totals.customer.spent += m_customer.spent;
      totals.customer.count += m_customer.count;
      totals.customer.ratingSum += m_customer.ratingSum;
      totals.customer.ratingCount += m_customer.ratingCount;

      // Push Monthly Records for Actors
      operations.push(
        { insertOne: { document: { key: ADMIN_KEY, type: TYPES.ADMIN, period: currentPeriod, stats: m_admin } } },
        { insertOne: { document: { key: CONCIERGE_ID, type: TYPES.USER, period: currentPeriod, stats: m_concierge } } },
        { insertOne: { document: { key: CUSTOMER_ID, type: TYPES.USER, period: currentPeriod, stats: m_customer } } }
      );
    }

    console.log("Generating TOTAL buckets...");

    // 1. Push Actor Totals
    operations.push(
      { insertOne: { document: { key: ADMIN_KEY, type: TYPES.ADMIN, period: "TOTAL", stats: totals.admin } } },
      { insertOne: { document: { key: CONCIERGE_ID, type: TYPES.USER, period: "TOTAL", stats: totals.concierge } } },
      { insertOne: { document: { key: CUSTOMER_ID, type: TYPES.USER, period: "TOTAL", stats: totals.customer } } }
    );

    // 2. Push Airport Totals (Leaderboard Data)
    Object.keys(airportMap).forEach(code => {
      const data = airportMap[code];
      operations.push({
        insertOne: {
          document: {
            key: code, // The Airport Code (DXB, JFK)
            type: TYPES.AIRPORT,
            period: "TOTAL",
            meta: data.meta, // Contains name
            stats: {
              count: data.count,
              revenue: data.revenue,
              gmv: data.gmv,
            },
          },
        },
      });
    });

    // 3. Push Service Totals (Popularity Data)
    Object.keys(serviceMap).forEach(id => {
      const data = serviceMap[id];
      operations.push({
        insertOne: {
          document: {
            key: id, // The Service ID
            type: TYPES.SERVICE,
            period: "TOTAL",
            meta: data.meta, // Contains name
            stats: {
              count: data.count,
            },
          },
        },
      });
    });

    if (operations.length > 0) {
      console.log(`Writing ${operations.length} records to database...`);
      await AnalyticsModel.bulkWrite(operations);
      console.log("✅ Seed Complete!");
      console.log(`   - Users/Admin: Monthly + Total`);
      console.log(`   - Airports: ${AIRPORTS.length} records (TOTAL period)`);
      console.log(`   - Services: ${SERVICES.length} records (TOTAL period)`);
    } else {
      console.log("No operations to write.");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed Error:", error);
    process.exit(1);
  }
};

seedAnalytics();
