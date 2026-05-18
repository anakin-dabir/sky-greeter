export const NOTIFICATION_EVENT_KEYS = {
  // Shared
  SYSTEM_ALERTS: "systemAlerts",
  GENERAL_ANNOUNCEMENTS: "generalAnnouncements",
  CHAT_MESSAGES: "chatMessages",

  // Customer
  BOOKING_UPDATES: "bookingUpdates",
  NEW_CONCIERGE_ASSIGNED: "newConciergeAssigned",
  PAYOUT_ALERTS: "payoutAlerts",
  OFFERS_AND_PROMOS: "offersAndPromos",

  // Concierge
  NEW_ASSIGNMENT: "newAssignment",
  ASSIGNMENT_UPDATES: "assignmentUpdates",
  CUSTOMER_CHAT: "customerChat",
  FINANCE_ALERTS: "financeAlerts",
  SCHEDULE_CHANGES: "scheduleChanges",

  // Admin
  NEW_BOOKING: "newBooking",
  BOOKING_ISSUES: "bookingIssues",
  CONCIERGE_ACTIVITY: "conciergeActivity",
  SYSTEM_LOGS: "systemLogs",
  FINANCE_ALERTS: "financeAlerts",
  USER_REPORTS: "userReports",
  CANCELLATION_REQUEST: "cancellationRequest",
};

export const NOTIFICATION_EVENT_GROUPS = {
  SHARED: ["systemAlerts", "generalAnnouncements"],
  CUSTOMER: ["bookingUpdates", "newConciergeAssigned"],
  CONCIERGE: ["newAssignment", "assignmentUpdates", "financeAlerts", "scheduleChanges"],
  ADMIN: ["newBooking", "conciergeActivity", "financeAlerts", "systemLogs", "userReports"],
};

export function getNotificationEventsForUI(role = "CUSTOMER") {
  let events = [...NOTIFICATION_EVENT_GROUPS.SHARED];
  if (role === "CUSTOMER") events.push(...NOTIFICATION_EVENT_GROUPS.CUSTOMER);
  else if (role === "CONCIERGE") events.push(...NOTIFICATION_EVENT_GROUPS.CONCIERGE);
  else events.push(...NOTIFICATION_EVENT_GROUPS.ADMIN);

  return events;
}

export function getNotificationEventsForRole(role = "CUSTOMER") {
  const SHARED_EVENTS = {
    systemAlerts: true,
    generalAnnouncements: true,
    chatMessages: true,
  };

  const CUSTOMER_EVENTS = {
    bookingUpdates: true,
    newConciergeAssigned: true,
  };

  const CONCIERGE_EVENTS = {
    newAssignment: true,
    assignmentUpdates: true,
    financeAlerts: true,
    customerChat: true,
    scheduleChanges: true,
  };

  const ADMIN_EVENTS = {
    newBooking: true,
    bookingIssues: true,
    conciergeActivity: true,
    financeAlerts: true,
    systemLogs: false,
    userReports: false,
  };

  if (role === "CUSTOMER") return { ...SHARED_EVENTS, ...CUSTOMER_EVENTS };
  else if (role === "CONCIERGE") return { ...SHARED_EVENTS, ...CONCIERGE_EVENTS };
  else return { ...SHARED_EVENTS, ...ADMIN_EVENTS };
}

export const NOTIFICATION_EVENT_LABELS_UI = {
  // Shared
  systemAlerts: {
    title: "System Alerts",
    description: "Important alerts about system outages, updates, or critical issues.",
  },
  generalAnnouncements: {
    title: "Announcements",
    description: "General updates, new features, and important platform announcements.",
  },
  chatMessages: {
    title: "Chat Messages",
    description: "Get notified when someone sends you a new message.",
  },

  // Customer
  bookingUpdates: {
    title: "Booking Updates",
    description: "Receive notifications when your booking status changes.",
  },
  newConciergeAssigned: {
    title: "Concierge Assigned",
    description: "Get notified when a concierge is assigned to your booking.",
  },
  payoutAlerts: {
    title: "Payment & Billing Alerts",
    description: "Get alerts about refunds, billing updates, and payment confirmations.",
  },
  offersAndPromos: {
    title: "Offers & Promotions",
    description: "Receive exclusive offers, promotions, and discount notifications.",
  },

  // Concierge
  newAssignment: {
    title: "New Assignments",
    description: "Get notified about new assignment offers sent to you.",
  },
  assignmentUpdates: {
    title: "Assignment Updates",
    description: "Receive updates on customer arrival, status changes, or booking adjustments.",
  },
  financeAlerts: {
    title: "Finance Alerts",
    description: "Get alerts about payout requests, payouts, and finance-related notifications.",
  },
  customerChat: {
    title: "Customer Messages",
    description: "Get notified when a customer sends you a message.",
  },
  scheduleChanges: {
    title: "Schedule Changes",
    description: "Updates about shift changes, schedule adjustments, or new work notices.",
  },

  // Admin
  newBooking: {
    title: "New Bookings",
    description: "Alerts when a new booking is created in the system.",
  },
  bookingIssues: {
    title: "Booking Issues",
    description: "Get notified about payment failures or booking-related problems.",
  },
  conciergeActivity: {
    title: "Concierge Activity",
    description: "Monitor concierge assignment activity.",
  },
  systemLogs: {
    title: "System Logs",
    description: "Notifications about system events, performance, and technical logs.",
  },
  financeAlerts: {
    title: "Finance Alerts",
    description: "Payment requests, payouts, and finance-related notifications.",
  },
  userReports: {
    title: "User Reports",
    description: "Alerts when a customer or concierge submits a report or complaint.",
  },
};

export const NOTIFICATION_EVENTS = {
  NEW_BOOKING: {
    title: "New Booking",
    message: "New booking has received and waiting for approval",
    event: NOTIFICATION_EVENT_KEYS.NEW_BOOKING,
  },
  BOOKING_CONFIRMED: {
    title: "Booking Confirmation",
    message: "Your booking has been confirmed",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },
  BOOKING_REJECTED: {
    title: "Booking Rejected",
    message: "Your booking has been rejected by admin",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },
  NEW_ASSIGNMENT: {
    title: "New Assignment",
    message: "You've got a new assignment",
    event: NOTIFICATION_EVENT_KEYS.NEW_ASSIGNMENT,
  },
  CANCELLATION_REQUEST: {
    title: "Cancellation Request",
    message: "User has requested booking cancellation",
    event: NOTIFICATION_EVENT_KEYS.CANCELLATION_REQUEST,
  },
  CANCELLATION_REJECTED: {
    title: "Cancellation Declined",
    message: "Your cancellation request has been declined",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },
  BOOKING_CANCELLED: {
    title: "Booking Cancelled",
    message: "Your booking has cancelled",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },
  ASSIGNMENT_CANCELLED: {
    title: "Assignment Update",
    message: "This assignment has cancelled",
    event: NOTIFICATION_EVENT_KEYS.ASSIGNMENT_UPDATES,
  },
  ASSIGNMENT_ACCEPTED: {
    title: "Concierge Assigned",
    message: "Concierge has assigned to booking",
    event: NOTIFICATION_EVENT_KEYS.NEW_CONCIERGE_ASSIGNED,
  },

  ASSIGNMENT_ACCEPTED_ADMIN: {
    title: "Assignment Accepted",
    message: "Concierge has accepted the assignment",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },
  ASSIGNMENT_REJECTED: {
    title: "Assignment Rejected",
    message: "The concierge has rejected the assignment. Please assign another concierge",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },
  ASSIGNMENT_CANCELLED: {
    title: "Assignment Cancelled",
    message: "Concierge has cancelled this booking, wait for new concierge",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },
  ASSIGNMENT_REASSIGNED: {
    title: "Assignment Reassigned",
    message: "This assignment has been reassigned to another concierge",
    event: NOTIFICATION_EVENT_KEYS.ASSIGNMENT_UPDATES,
  },
  ASSIGNMENT_CANCELLED_ADMIN: {
    title: "Assignment Cancelled",
    message: "The concierge has cancelled this booking. Reassignment required",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },

  ASSIGNMENT_COMPLETED: {
    title: "Booking Completed",
    message: "Your trip is now complete, Please rate your concierge",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },

  ASSIGNMENT_COMPLETED_ADMIN: {
    title: "Booking Completed",
    message: "The concierge has completed the booking",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },

  BOOKING_DISPATCH_STATUS_UPDATED: {
    title: "Dispatch Status Updated",
    message: "Your booking dispatch status has been updated",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },

  ASSIGNMENT_DISPATCH_STATUS_UPDATED: {
    title: "Assignment Status Updated",
    message: "The dispatch status for this assignment has been updated",
    event: NOTIFICATION_EVENT_KEYS.ASSIGNMENT_UPDATES,
  },

  DISPATCH_STATUS_UPDATED_ADMIN: {
    title: "Dispatch Status Updated",
    message: "A booking dispatch status has been updated",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },

  BOOKING_STATE_UPDATED: {
    title: "Booking State Updated",
    message: "Your booking state has been updated",
    event: NOTIFICATION_EVENT_KEYS.BOOKING_UPDATES,
  },

  ASSIGNMENT_BOOKING_STATE_UPDATED: {
    title: "Booking State Updated",
    message: "The booking state for this assignment has been updated",
    event: NOTIFICATION_EVENT_KEYS.ASSIGNMENT_UPDATES,
  },

  BOOKING_STATE_UPDATED_ADMIN: {
    title: "Booking State Updated",
    message: "A booking state has been updated",
    event: NOTIFICATION_EVENT_KEYS.CONCIERGE_ACTIVITY,
  },

  PAYOUT_REQUESTED: {
    title: "Payout Request",
    message: "This concierge has requested payout",
    event: NOTIFICATION_EVENT_KEYS.FINANCE_ALERTS,
  },

  PAYOUT_ACCEPTED: {
    title: "Payout Success",
    message: "Payment has been processed successfully",
    event: NOTIFICATION_EVENT_KEYS.FINANCE_ALERTS,
  },

  PAYOUT_REJECTED: {
    title: "Payout Rejected",
    message: "Your payout request has been rejected",
    event: NOTIFICATION_EVENT_KEYS.FINANCE_ALERTS,
  },
};
