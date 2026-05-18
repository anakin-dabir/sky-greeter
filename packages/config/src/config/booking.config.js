export const BOOKING_STATUSES = {
  ORDER: "ORDER",
  ADMIN_REVIEW: "ADMIN_REVIEW",
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  CANCELLED: "CANCELLED",
  COMPLETED: "COMPLETED",
};
export const BOOKING_STATUSES_MAP = Object.keys(BOOKING_STATUSES);

export const INTERNAL_BOOKING_STATUSES = {
  /** ORDER */
  DRAFT: "DRAFT",
  PAYMENT_PROCESSING: "PAYMENT_PROCESSING",

  /** ADMIN REVIEW */
  AWAITING_APPROVAL: "AWAITING_APPROVAL",
  ADMIN_REJECTED: "ADMIN_REJECTED",

  /** CANCELLED */
  PAYMENT_FAILED: "PAYMENT_FAILED",
  CANCELLED: "CANCELLED",

  /** PENDING */
  AWAITING_ASSIGNMENT: "AWAITING_ASSIGNMENT",
  CONFIRMED: "CONFIRMED",
  ASSIGNMENT_PROGRESS: "ASSIGNMENT_PROGRESS",
  CANCELLATION_REQUESTED: "CANCELLATION_REQUESTED",

  /** ACTIVE */
  ACTIVE: "ACTIVE",

  /** COMPLETED */
  COMPLETED: "COMPLETED",
};
export const INTERNAL_BOOKING_STATUSES_MAP = Object.keys(INTERNAL_BOOKING_STATUSES);

export const PAYMENT_STATUSES = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  APPROVED: "APPROVED",
  CANCELED: "CANCELED",
  FAILED: "FAILED",
};

export const PAYMENT_STATUSES_ENUM = Object.keys(PAYMENT_STATUSES);

export const SERVICE_TYPES = {
  Arrival: "Arrival",
  Departure: "Departure",
  FlightConnection: "Flight Connection",
  FastTrack: "Fast Track",
  VIPLounge: "VIP Lounge",
  GroundTransportation: "Ground Transportation",
  curbsideCoordination: "Curbside Assistance",
  AccessibleServices: "Accessible Services",
};
export const SERVICE_TYPES_ENUM = Object.values(SERVICE_TYPES);
export const RESERVATION_TYPE_ENUM = ["Departing", "Connecting", "Arrival"];

export const BOOKING_STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "Pending", value: BOOKING_STATUSES.PENDING },
  { label: "Active", value: BOOKING_STATUSES.ACTIVE },
  { label: "Completed", value: BOOKING_STATUSES.COMPLETED },
  { label: "Cancelled", value: BOOKING_STATUSES.CANCELLED },
];

export const ADMIN_BOOKING_STATUS_OPTIONS = [
  { label: "Order", value: BOOKING_STATUSES.ORDER },
  { label: "Admin Review", value: BOOKING_STATUSES.ADMIN_REVIEW },
  { label: "Pending", value: BOOKING_STATUSES.PENDING },
  { label: "Active", value: BOOKING_STATUSES.ACTIVE },
  { label: "Completed", value: BOOKING_STATUSES.COMPLETED },
  { label: "Cancelled", value: BOOKING_STATUSES.CANCELLED },
];

export const SIMPLE_BOOKING_STATUS_OPTIONS = [
  { label: "Pending", value: BOOKING_STATUSES.PENDING },
  { label: "Active", value: BOOKING_STATUSES.ACTIVE },
  { label: "Completed", value: BOOKING_STATUSES.COMPLETED },
  { label: "Cancelled", value: BOOKING_STATUSES.CANCELLED },
];

/**
  ORDER
  PAYMENT_PENDING
  PAYMENT_COMPLETED
  AWAITING_ASSIGNMENT
  ASSIGNED
  AWAITING_CONCIERGE_ACCEPTANCE
  ACCEPTED
  ACTIVE
  CANCELLATION_REQUESTED
  CANCELLATION_APPROVED
  FINISHED
*/

export const ADD_ON_OPTIONS = [
  { key: "CHILD_TRAVEL_SUPPORT", label: "Child Travel Support" },
  { key: "EXTRA_SECURITY_FAST_TRACK", label: "Extra Security Fast Track" },
  { key: "WHEELCHAIR_MOBILITY_ESCORT", label: "Wheelchair / Mobility Escort" },
  { key: "AIRPORT_LOUNGE_ACCESS", label: "Airport Lounge Access" },
  { key: "PRIVATE_BAGGAGE_PORTER", label: "Private Baggage Porter" },
  { key: "PRIVATE_SUV_LIMO_TRANSFER", label: "Private SUV / Limo Transfer" },
  { key: "UNACCOMPANIED_MINOR_ESCORT", label: "Unaccompanied Minor Escort" },
];

export const getBookingStatusAccordingToPayment = status => {
  let bookingStatus;

  if ([PAYMENT_STATUSES.CANCELED, PAYMENT_STATUSES.FAILED].includes(status)) {
    bookingStatus = {
      status: BOOKING_STATUSES.CANCELLED,
      subStatus: INTERNAL_BOOKING_STATUSES.PAYMENT_FAILED
    };
  } else if (status === PAYMENT_STATUSES.PENDING) {
    bookingStatus = {
      subStatus: INTERNAL_BOOKING_STATUSES.PAYMENT_PROCESSING
    };
  } else {
    bookingStatus = {
      status: BOOKING_STATUSES.ADMIN_REVIEW,
      subStatus: INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL
    };
  }

  return bookingStatus;
};

export const getDefaultSubStatus = status => {
  switch (status) {
    case BOOKING_STATUSES.ORDER:
      return INTERNAL_BOOKING_STATUSES.DRAFT;
    case BOOKING_STATUSES.ADMIN_REVIEW:
      return INTERNAL_BOOKING_STATUSES.AWAITING_APPROVAL;
    case BOOKING_STATUSES.PENDING:
      return INTERNAL_BOOKING_STATUSES.AWAITING_ASSIGNMENT;
    case BOOKING_STATUSES.ACTIVE:
      return INTERNAL_BOOKING_STATUSES.ACTIVE;
    case BOOKING_STATUSES.CANCELLED:
      return INTERNAL_BOOKING_STATUSES.CANCELLED;
    case BOOKING_STATUSES.COMPLETED:
      return INTERNAL_BOOKING_STATUSES.COMPLETED;
    default:
      return null;
  }
};
