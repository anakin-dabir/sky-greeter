/**
 * @typedef {'Users' | 'UsersList' | 'Bookings' | 'BookingsList' | 'Notifications' | 'NotificationsList' | 'NotificationsCount' | 'Wallet' | 'PayoutsList' | 'PayoutMethodsList' | 'Jobs' | 'JobsList' | 'JobApplications' | 'JobApplicationsList' | 'PricingList'} CacheResourceType
 */

/**
 * Standard keys used for RTK Query tags and Socket Cache Invalidation signals.
 * These keys ensure precise, granular control over the client-side cache.
 *
 * Single-Item Tags (use with ID):
 * - USERS, BOOKINGS, NOTIFICATIONS
 *
 * List/Global Tags (use without ID):
 * - USERS_LIST, BOOKINGS_LIST, NOTIFICATIONS_LIST, NOTIFICATIONS_COUNT, WALLET, PAYOUTS_LIST
 *
 */
export const CACHE_KEYS = {
  // USER-RELATED (Profile, Admin Users, Me)
  USERS: "Users", // Single user detail: { type: 'Users', id: <userId> }
  USERS_LIST: "UsersList", // All user lists (Customers, Concierges, Admin View)

  // BOOKING-RELATED
  BOOKINGS: "Bookings", // Single booking detail: { type: 'Bookings', id: <bookingId> }
  BOOKINGS_LIST: "BookingsList", // All booking lists (Customer dashboard, Admin view, Concierge view)
  DISPATCH_BOOKINGS: "DispatchBookingsList",

  // NOTIFICATION-RELATED
  NOTIFICATIONS: "Notifications", // Used for individual notification updates
  NOTIFICATIONS_LIST: "NotificationsList", // General notification list
  NOTIFICATIONS_COUNT: "NotificationsCount", // The unread counter

  // FINANCIAL/PAYOUTS
  WALLET: "Wallet", // The user's wallet/balance data
  PAYOUTS_LIST: "PayoutsList", // All payout requests (Admin or Concierge view)
  PAYOUT_METHODS_LIST: "PayoutMethodsList", // Concierge payout methods list

  // JOBS / CAREERS
  JOBS: "Jobs", // Single job detail: { type: 'Jobs', id: <jobCode> }
  JOBS_LIST: "JobsList", // Admin/public job list

  JOB_APPLICATIONS: "JobApplications", // Single application: { type: 'JobApplications', id: <applicationId> }
  JOB_APPLICATIONS_LIST: "JobApplicationsList", // List per jobCode or global

  SQUARE: "SquareConnectionStatus",

  PRICING_LIST: "PricingList",
  PRICING_POLICY: "PricingPolicy",
};
