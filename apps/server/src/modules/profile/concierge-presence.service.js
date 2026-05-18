import { USER_ROLES } from "@worldwidegreeter/config";
import { BookingModel, SessionModel } from "../../models/index.js";
import { io as socketIO } from "../../socket/index.js";

const ACTIVE_DISPATCH_STATUSES = ["ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT"];
const ACTIVE_BOOKING_STATUSES = ["PENDING", "ACTIVE"];
const LIVE_SESSION_WINDOW_MS = 2 * 60 * 1000;

const normalizeStatus = value => String(value || "").trim().toUpperCase().replace(/[\s-]+/g, "_");

function resolveEffectiveAvailabilityStatus({ storedStatus, isOnline, activeAssignments }) {
  if (["BLOCKED", "SUSPENDED"].includes(normalizeStatus(storedStatus))) return "BLOCKED";
  if (!isOnline) return "OFFLINE";
  if (activeAssignments > 0) return "BUSY";

  const normalizedStoredStatus = normalizeStatus(storedStatus);
  if (["BUSY", "ON_BREAK", "BREAK"].includes(normalizedStoredStatus)) return normalizedStoredStatus;
  return "AVAILABLE";
}

async function getLiveSocketPresenceMap() {
  try {
    const io = socketIO();
    const sockets = await io.fetchSockets();
    const connectedIds = new Set();

    sockets.forEach(socket => {
      if (String(socket?.user?.role || "").toUpperCase() !== USER_ROLES.CONCIERGE) return;
      const userId = String(socket?.user?._id || "");
      if (userId) connectedIds.add(userId);
    });

    return {
      source: "socket",
      connectedIds,
    };
  } catch {
    return {
      source: "session",
      connectedIds: new Set(),
    };
  }
}

export async function attachConciergePresence(concierges) {
  const docs = Array.isArray(concierges) ? concierges : [];
  const ids = docs.map(item => String(item?._id || "")).filter(Boolean);
  if (!ids.length) return docs;

  const [socketPresence, sessionRows, assignmentRows] = await Promise.all([
    getLiveSocketPresenceMap(),
    SessionModel.aggregate([
      { $match: { user: { $in: docs.map(item => item._id) } } },
      { $group: { _id: "$user", lastSeenAt: { $max: "$lastOnlineAt" } } },
    ]),
    BookingModel.aggregate([
      {
        $match: {
          concierge: { $in: docs.map(item => item._id) },
          status: { $in: ACTIVE_BOOKING_STATUSES },
          dispatchStatus: { $in: ACTIVE_DISPATCH_STATUSES },
        },
      },
      { $group: { _id: "$concierge", activeAssignments: { $sum: 1 } } },
    ]),
  ]);

  const lastSeenMap = new Map(sessionRows.map(row => [String(row._id), row.lastSeenAt || null]));
  const activeAssignmentMap = new Map(assignmentRows.map(row => [String(row._id), Number(row.activeAssignments || 0)]));
  const now = Date.now();

  return docs.map(item => {
    const id = String(item._id);
    const lastSeenAt = lastSeenMap.get(id) || null;
    const activeAssignments = activeAssignmentMap.get(id) || 0;
    const hasLiveSocket = socketPresence.connectedIds.has(id);
    const isRecentlyActive = lastSeenAt ? now - new Date(lastSeenAt).getTime() <= LIVE_SESSION_WINDOW_MS : false;
    const isOnline = socketPresence.source === "socket" ? hasLiveSocket : isRecentlyActive;
    const storedStatus = item?.moderation?.isSuspended
      ? "BLOCKED"
      : item?.profile?.status || item?.status || "AVAILABLE";
    const effectiveAvailabilityStatus = resolveEffectiveAvailabilityStatus({ storedStatus, isOnline, activeAssignments });

    return {
      ...item,
      lastSeenAt,
      isOnline,
      activeAssignments,
      liveAvailabilityStatus: isOnline ? "AVAILABLE" : "OFFLINE",
      availabilityStatus: effectiveAvailabilityStatus,
      presenceSource: socketPresence.source,
    };
  });
}
