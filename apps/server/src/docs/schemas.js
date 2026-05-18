/**
 * @openapi
 * components:
 *   schemas:
 *     # =========================================================
 *     # CORE / SHARED BUILDING BLOCKS
 *     # =========================================================
 *
 *     MongoId:
 *       type: string
 *       description: >
 *         MongoDB ObjectId represented as a 24-character hexadecimal string.
 *         Used across the API as the identifier for database documents.
 *       pattern: "^[a-fA-F0-9]{24}$"
 *       example: "65b3a2d3f1c2a9e4b7c1d0aa"
 *
 *     DateTime:
 *       type: string
 *       format: date-time
 *       description: >
 *         ISO-8601 date-time string (UTC). Commonly used for createdAt/updatedAt and timestamp fields.
 *       example: "2026-01-15T10:20:30.000Z"
 *
 *     Attachment:
 *       type: object
 *       description: >
 *         Generic attachment model used by messaging and other modules.
 *         Attachments are stored externally (CDN/object storage) and referenced by URL.
 *       properties:
 *         url:
 *           type: string
 *           description: Public URL of the uploaded resource.
 *           example: "https://cdn.worldwidegreeter.com/file.png"
 *         type:
 *           type: string
 *           description: Type of attachment.
 *           enum: [image, video, file]
 *       required: [url, type]
 *
 *
 *     # =========================================================
 *     # MAIN / PRIMARY DOMAIN SCHEMAS (TOP PRIORITY)
 *     # =========================================================
 *
 *     User:
 *       type: object
 *       description: >
 *         User object returned by APIs (response-safe DTO). Sensitive fields like password, tokens,
 *         and internal auth metadata should not be returned in public responses.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         verified:
 *           type: boolean
 *           description: Whether the user's email/identity has been verified (as defined by your auth flow).
 *           example: true
 *         role:
 *           type: string
 *           description: Role value used for authorization checks (enum defined in config).
 *           example: "CUSTOMER"
 *         email:
 *           type: string
 *           format: email
 *           description: Primary email for login and communication.
 *           example: "user@example.com"
 *         phoneNo:
 *           type: string
 *           description: Primary phone number for contact and optional 2FA.
 *           example: "+1 555 123 4567"
 *         firstName:
 *           type: string
 *           description: User first name.
 *           example: "John"
 *         lastName:
 *           type: string
 *           description: User last name.
 *           example: "Doe"
 *         img_url:
 *           type: string
 *           nullable: true
 *           description: Optional profile image URL.
 *         address:
 *           type: object
 *           description: Optional address details used for profile/admin reference.
 *           properties:
 *             address: { type: string, description: Street address line. }
 *             city: { type: string, description: City name. }
 *             country: { type: string, description: Country name. }
 *         profile:
 *           type: object
 *           description: User profile preferences and descriptive information.
 *           properties:
 *             specialRequest: { type: string, nullable: true, description: Optional requests/preferences. }
 *             bio: { type: string, nullable: true, description: Optional short bio. }
 *             languages:
 *               type: array
 *               description: Languages spoken/understood by the user.
 *               items: { type: string }
 *         userPreferences:
 *           type: object
 *           description: User settings that affect UX and security.
 *           properties:
 *             enableTwoFactorAuth: { type: boolean, example: false, description: Whether 2FA is enabled for the account. }
 *             language: { type: string, example: "en", description: UI language preference. }
 *             timezone: { type: string, nullable: true, example: "America/New_York", description: Preferred timezone for display in UI. }
 *         notificationPreferences:
 *           type: object
 *           description: Preferences controlling how and when notifications are delivered.
 *           properties:
 *             deliveryMethods:
 *               type: object
 *               description: Channels used to deliver notifications.
 *               properties:
 *                 realtime: { type: boolean, example: true, description: Real-time in-app delivery (e.g., sockets). }
 *                 push: { type: boolean, example: false, description: Push notifications via mobile/web push. }
 *                 email: { type: boolean, example: false, description: Email notifications. }
 *             events:
 *               type: object
 *               description: Per-event toggle map (keys depend on your event catalog).
 *               additionalProperties: true
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *     UserCreate:
 *       type: object
 *       description: Payload used when creating/registering a new user.
 *       properties:
 *         email: { type: string, format: email, description: User email for login. }
 *         password: { type: string, format: password, description: User password (never returned in responses). }
 *         firstName: { type: string, description: User first name. }
 *         lastName: { type: string, description: User last name. }
 *         phoneNo: { type: string, description: Optional phone number. }
 *       required: [email, password, firstName]
 *
 *
 *     # -------------------------
 *     # BOOKINGS (CORE BUSINESS OBJECT)
 *     # -------------------------
 *
 *     BookingAirport:
 *       type: object
 *       description: Airport details used inside booking flight objects.
 *       properties:
 *         name: { type: string, example: "John F. Kennedy International Airport", description: Airport full name. }
 *         code: { type: string, example: "JFK", description: IATA airport code. }
 *         city: { type: string, example: "New York", description: City of the airport. }
 *         latitude: { type: number, example: 40.6413, description: Latitude coordinate. }
 *         longitude: { type: number, example: -73.7781, description: Longitude coordinate. }
 *
 *     BookingFlightDriver:
 *       type: object
 *       description: Driver details in case passenger is being dropped off by a driver/company.
 *       properties:
 *         companyName: { type: string, nullable: true, description: Company name of driver/service. }
 *         confirmationNo: { type: string, nullable: true, description: Optional confirmation number for pickup/dropoff. }
 *         name: { type: string, nullable: true, description: Driver name. }
 *         phoneNo: { type: string, nullable: true, description: Driver phone number. }
 *
 *     BookingFlight:
 *       type: object
 *       description: Flight and airport context for a booking.
 *       properties:
 *         airport:
 *           $ref: "#/components/schemas/BookingAirport"
 *         type:
 *           type: string
 *           description: Flight category.
 *           enum: [Domestic, International]
 *         flightNo: { type: string, nullable: true, description: Airline flight number. }
 *         airline: { type: string, nullable: true, description: Airline name/code. }
 *         dateTime:
 *           $ref: "#/components/schemas/DateTime"
 *         driverDropoff:
 *           type: boolean
 *           description: Whether a driver dropoff is involved.
 *           example: false
 *         driver:
 *           $ref: "#/components/schemas/BookingFlightDriver"
 *
 *     BookingPassenger:
 *       type: object
 *       description: Passenger details for the booking.
 *       properties:
 *         pnr: { type: string, nullable: true, description: Passenger Name Record (if available). }
 *         firstName: { type: string, nullable: true, description: Passenger first name. }
 *         lastName: { type: string, nullable: true, description: Passenger last name. }
 *         gender:
 *           type: string
 *           nullable: true
 *           description: Passenger gender (if collected).
 *           enum: [Male, Female, Other]
 *         age: { type: integer, nullable: true, example: 34, description: Passenger age (if collected). }
 *         language: { type: string, nullable: true, example: "en", description: Preferred language for communication. }
 *         email: { type: string, format: email, nullable: true, description: Passenger email (if different from booking user). }
 *         phoneNo: { type: string, nullable: true, description: Passenger phone number. }
 *         note: { type: string, nullable: true, description: Special notes for concierge/service team. }
 *
 *     BookingExtras:
 *       type: object
 *       description: Headcount and baggage/pets metadata for service planning.
 *       properties:
 *         adults: { type: integer, example: 2, description: Number of adults. }
 *         children: { type: integer, example: 1, description: Number of children. }
 *         infants: { type: integer, example: 0, description: Number of infants. }
 *         bags: { type: integer, example: 2, description: Number of bags. }
 *         pets: { type: integer, example: 0, description: Number of pets. }
 *
 *     BookingCancellation:
 *       type: object
 *       description: Cancellation request + final cancellation metadata, including refund amounts when relevant.
 *       properties:
 *         requested: { type: boolean, example: false, description: Whether cancellation was requested. }
 *         requestedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *         reason: { type: string, nullable: true, description: Optional cancellation reason. }
 *         cancelledAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *         cancelledBy:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *         refundAmount:
 *           type: object
 *           description: Refund breakdown (if applicable).
 *           properties:
 *             amount: { type: number, nullable: true, description: Refund amount. }
 *             currency: { type: string, example: "USD", description: Refund currency. }
 *
 *     BookingAssignment:
 *       type: object
 *       description: Concierge assignment lifecycle.
 *       properties:
 *         assigned: { type: boolean, example: false, description: Whether a concierge has been assigned. }
 *         assignedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *
 *     BookingOrder:
 *       type: object
 *       description: Order object metadata (especially for Square / external payment/order systems).
 *       properties:
 *         id: { type: string, description: Provider order id. }
 *         sourceType: { type: string, nullable: true, description: Where the order originated from (if tracked). }
 *         externalDetails:
 *           type: object
 *           description: Provider-specific external details.
 *           properties:
 *             source: { type: string, nullable: true }
 *             type: { type: string, nullable: true }
 *
 *     BookingPayment:
 *       type: object
 *       description: Payment metadata for the booking (e.g., Square payment status and receipt details).
 *       properties:
 *         id: { type: string, nullable: true, description: Provider payment id. }
 *         status: { type: string, example: "PENDING", description: Payment status from payment provider. }
 *         note: { type: string, nullable: true, description: Optional payment notes. }
 *         receiptId: { type: string, nullable: true, description: Receipt identifier (provider-specific). }
 *         receiptUrl: { type: string, nullable: true, description: Receipt URL (provider-specific). }
 *         amountPaid:
 *           type: object
 *           description: Amount actually paid.
 *           properties:
 *             amount: { type: number, nullable: true }
 *             currency: { type: string, nullable: true }
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *
 *     BookingReviews:
 *       type: object
 *       description: Reviews submitted by concierge and/or the user.
 *       properties:
 *         conciergeReview: { type: number, minimum: 1, maximum: 5, nullable: true, description: Rating given to the concierge. }
 *         userReview: { type: number, minimum: 1, maximum: 5, nullable: true, description: Rating given by concierge/user depending on flow. }
 *
 *     Booking:
 *       type: object
 *       description: >
 *         Core booking object. Represents a full airport concierge reservation including
 *         flight details, passenger metadata, pricing, payment status, dispatch status, and assignments.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         bookingId:
 *           type: string
 *           description: Human-friendly booking identifier used in UI and operations (often prefixed).
 *           example: "SG_abc123xyz"
 *         participants:
 *           type: array
 *           description: Participant user ids involved in booking communication (e.g., user + concierge).
 *           items:
 *             $ref: "#/components/schemas/MongoId"
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *         concierge:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *         flight:
 *           $ref: "#/components/schemas/BookingFlight"
 *         passenger:
 *           $ref: "#/components/schemas/BookingPassenger"
 *         extras:
 *           $ref: "#/components/schemas/BookingExtras"
 *         cancellation:
 *           $ref: "#/components/schemas/BookingCancellation"
 *         assignment:
 *           $ref: "#/components/schemas/BookingAssignment"
 *         order:
 *           $ref: "#/components/schemas/BookingOrder"
 *         payment:
 *           $ref: "#/components/schemas/BookingPayment"
 *         reviews:
 *           $ref: "#/components/schemas/BookingReviews"
 *         price:
 *           type: object
 *           description: Pricing details for booking.
 *           properties:
 *             basePrice: { type: number, nullable: true, description: Base price for booking/service. }
 *             currency: { type: string, nullable: true, description: Currency used for price. }
 *         reservationType:
 *           type: string
 *           nullable: true
 *           description: Reservation type/category (if applicable).
 *         serviceType:
 *           type: string
 *           nullable: true
 *           description: Service type selected by user (if applicable).
 *         status:
 *           type: string
 *           description: High-level booking state (business-defined).
 *           example: "ORDER"
 *         subStatus:
 *           type: string
 *           description: More granular booking state.
 *           example: "DRAFT"
 *         dispatchStatus:
 *           type: string
 *           description: Operational dispatch lifecycle status.
 *           enum: [PENDING, UNASSIGNED, ASSIGNED, ACCEPTED, ON_THE_WAY, EN_ROUTE, ON_LOCATION, ON_SITE, IN_PROGRESS, WITH_CLIENT, COMPLETED, DONE, NO_SHOW]
 *           example: "UNASSIGNED"
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     Service:
 *       type: object
 *       description: >
 *         Service catalog entry used for pricing and selection (e.g., VIP Meet & Greet).
 *         In many systems this is a seed-like collection rather than user-generated.
 *       properties:
 *         _id:
 *           type: string
 *           description: Service code / identifier used by the system.
 *           example: "VIP_MEET_GREET"
 *         name:
 *           type: string
 *           description: Display name for the service.
 *           example: "VIP Meet & Greet"
 *         basePrice:
 *           type: number
 *           description: Base price for the service.
 *           example: 150
 *         familyPrice:
 *           type: number
 *           description: Price for family/group variant (if applicable).
 *           example: 250
 *         currency:
 *           type: string
 *           description: Currency for pricing.
 *           example: "USD"
 *
 *
 *     Wallet:
 *       type: object
 *       description: >
 *         Wallet object tracking user/concierge earnings and balances. In your current design,
 *         wallet id is the same as the user id.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *           description: User id (wallet id == user id).
 *         balance:
 *           type: number
 *           description: Current available wallet balance.
 *           example: 120.5
 *         totalEarnings:
 *           type: number
 *           description: Lifetime total earnings recorded to the wallet.
 *           example: 980.0
 *         totalWithdrawal:
 *           type: number
 *           description: Lifetime withdrawals requested/processed.
 *           example: 200.0
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     Transaction:
 *       type: object
 *       description: >
 *         Wallet ledger entry. Credits and debits should be represented as separate transactions
 *         to keep the system auditable and easy to reconcile.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         booking:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: Related booking id (if this transaction came from a booking).
 *         payout:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: Related payout id (if this transaction is linked to a payout).
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *           description: Wallet owner/user id.
 *         amount:
 *           type: number
 *           description: Transaction amount (positive numeric value; type indicates direction).
 *           example: 75
 *         paymentMethod:
 *           type: string
 *           description: Method used for payout/collection (enum defined in config).
 *           example: "BANK_TRANSFER"
 *         type:
 *           type: string
 *           description: CREDIT increases wallet balance, DEBIT reduces it.
 *           enum: [CREDIT, DEBIT]
 *         source:
 *           type: string
 *           description: Source system that generated the transaction.
 *           enum: [BOOKING, PAYOUT]
 *         status:
 *           type: string
 *           description: Processing status for this transaction.
 *           enum: [SUCCESS, PENDING, FAILED]
 *         description:
 *           type: string
 *           nullable: true
 *           description: Optional note for admins/audit trail.
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     # -------------------------
 *     # CHAT / MESSAGE
 *     # -------------------------
 *
 *     ChatLastMessage:
 *       type: object
 *       description: Snapshot of the most recent message for listing views.
 *       properties:
 *         content: { type: string, description: Text content for the message preview. }
 *         sender:
 *           $ref: "#/components/schemas/MongoId"
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         type:
 *           type: string
 *           description: Whether the last message is text-only or contains attachments.
 *           enum: [TEXT, ATTACHMENT]
 *
 *     Chat:
 *       type: object
 *       description: >
 *         Conversation between participants (typically user and concierge).
 *         Stores participants and lastMessage snapshot for efficient listing.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         participants:
 *           type: array
 *           description: User ids participating in the chat.
 *           items:
 *             $ref: "#/components/schemas/MongoId"
 *         uid:
 *           type: string
 *           nullable: true
 *           description: Optional external unique id / thread id (if used by your system).
 *         lastMessage:
 *           $ref: "#/components/schemas/ChatLastMessage"
 *         unreadCounts:
 *           type: object
 *           description: Map of userId -> unread count (useful for multi-user chat UX).
 *           additionalProperties:
 *             type: integer
 *             example: 3
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *     Message:
 *       type: object
 *       description: Individual message entity stored under a conversation.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         conversation:
 *           $ref: "#/components/schemas/MongoId"
 *           description: Chat/conversation id this message belongs to.
 *         sender:
 *           $ref: "#/components/schemas/MongoId"
 *           description: Sender user id.
 *         content:
 *           type: string
 *           nullable: true
 *           description: Message content (nullable when message is attachments-only).
 *         attachments:
 *           type: array
 *           description: Optional attachments included with this message.
 *           items:
 *             $ref: "#/components/schemas/Attachment"
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     # -------------------------
 *     # NOTIFICATIONS
 *     # -------------------------
 *
 *     Notification:
 *       type: object
 *       description: >
 *         In-app notification entity. Can be triggered by booking events, assignment events,
 *         payment events, and other lifecycle updates.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *           description: Receiver user id.
 *         event:
 *           type: string
 *           description: Event key used by the system to categorize notification.
 *           example: "BOOKING_ASSIGNED"
 *         title:
 *           type: string
 *           description: Short title displayed to the user.
 *         message:
 *           type: string
 *           description: Detailed message shown in UI.
 *         type:
 *           type: string
 *           nullable: true
 *           description: Optional category/type used by frontend (if you distinguish types).
 *         data:
 *           description: >
 *             Arbitrary metadata payload used by frontend to deep-link or render context.
 *             Can be object/array/string/number/boolean based on event.
 *           nullable: true
 *           oneOf:
 *             - type: object
 *             - type: array
 *             - type: string
 *             - type: number
 *             - type: boolean
 *         read:
 *           type: boolean
 *           description: Whether user has marked/seen the notification.
 *           example: false
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     # =========================================================
 *     # SECONDARY / OPERATIONAL SCHEMAS (STILL IMPORTANT)
 *     # =========================================================
 *
 *     SquareAccount:
 *       type: object
 *       description: >
 *         Square integration account mapping stored server-side. Tokens are sensitive and should
 *         generally not be returned to client applications.
 *       properties:
 *         _id:
 *           type: string
 *           description: Internal document id for Square account mapping.
 *           example: "square-account-id"
 *         merchantId:
 *           type: string
 *           description: Square merchant id.
 *         locationId:
 *           type: string
 *           description: Square location id used for orders/payments.
 *         accessToken:
 *           type: string
 *           description: Sensitive token (should not be returned in public responses).
 *         refreshToken:
 *           type: string
 *           description: Sensitive token (should not be returned in public responses).
 *         expiresAt:
 *           $ref: "#/components/schemas/DateTime"
 *         isConnected:
 *           type: boolean
 *           description: Whether Square account is connected and usable.
 *           example: true
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     ConciergeApplication:
 *       type: object
 *       description: >
 *         Concierge application submitted by candidates. Contains identity documents and
 *         sensitive information (e.g., SSN). Only expose fields required for the specific UI
 *         and avoid returning sensitive fields in public endpoints.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         firstName:
 *           type: string
 *           description: Applicant first name.
 *         lastName:
 *           type: string
 *           description: Applicant last name.
 *         email:
 *           type: string
 *           format: email
 *           description: Applicant email.
 *         phoneNo:
 *           type: string
 *           description: Applicant phone number.
 *         ssn:
 *           type: string
 *           nullable: true
 *           description: Sensitive; should not be returned to public consumers.
 *         city:
 *           type: string
 *           nullable: true
 *           description: City of applicant.
 *         country:
 *           type: string
 *           nullable: true
 *           description: Country of applicant.
 *         address:
 *           type: string
 *           nullable: true
 *           description: Applicant address.
 *         licenseFront:
 *           type: string
 *           nullable: true
 *           description: URL or identifier for front-side license image.
 *         licenseBack:
 *           type: string
 *           nullable: true
 *           description: URL or identifier for back-side license image.
 *         profileImage:
 *           type: string
 *           nullable: true
 *           description: Optional profile photo URL.
 *         notes:
 *           type: string
 *           nullable: true
 *           description: Internal/admin notes related to application.
 *         status:
 *           type: string
 *           description: Review status for application.
 *           enum: [PENDING, APPROVED, REJECTED]
 *           example: "PENDING"
 *         reviewedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *         reviewedBy:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *       required: [firstName, email, phoneNo]
 *
 *
 *     # =========================================================
 *     # SUPPORTING / “OTHER” SCHEMAS (KEEP AT THE END)
 *     # =========================================================
 *
 *     Payout:
 *       type: object
 *       description: >
 *         Payout request/record used for concierge withdrawals or payout processing.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         status:
 *           type: string
 *           description: Payout processing status.
 *           example: "PENDING"
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *           description: User/concierge who will receive the payout.
 *         serviceDetails:
 *           type: string
 *           description: Human-readable description for why this payout exists (audit trail).
 *           example: "Concierge payout for Booking SG_abc123xyz"
 *         amount:
 *           type: number
 *           description: Payout amount.
 *           example: 150
 *         currency:
 *           type: string
 *           description: Currency for payout amount.
 *           example: "USD"
 *         payoutMethod:
 *           type: string
 *           description: Method enum from config (e.g., bank transfer).
 *           example: "BANK_TRANSFER"
 *         notes:
 *           type: string
 *           nullable: true
 *           description: Optional admin notes.
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *     PayoutCreate:
 *       type: object
 *       description: Payload used to create a payout request.
 *       properties:
 *         amount: { type: number, example: 150, description: Payout amount to request. }
 *         payoutMethod: { type: string, example: "BANK_TRANSFER", description: Desired payout method. }
 *         serviceDetails: { type: string, nullable: true, description: Optional detail message for audit trail. }
 *         notes: { type: string, nullable: true, description: Optional notes. }
 *       required: [amount, payoutMethod]
 *
 *
 *     Log:
 *       type: object
 *       description: >
 *         System log entry used for audit/debugging. Payload fields are intentionally flexible
 *         (Mixed) to support multiple events without rigid schema constraints.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         event:
 *           type: string
 *           description: Event name / key.
 *           example: "BOOKING_STATUS_CHANGED"
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: User that triggered the event (if applicable).
 *         data:
 *           description: Arbitrary payload (Mixed).
 *           nullable: true
 *           oneOf:
 *             - type: object
 *             - type: array
 *             - type: string
 *             - type: number
 *             - type: boolean
 *         meta:
 *           description: Arbitrary metadata (Mixed).
 *           nullable: true
 *           oneOf:
 *             - type: object
 *             - type: array
 *             - type: string
 *             - type: number
 *             - type: boolean
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     AnalyticsStats:
 *       type: object
 *       description: Aggregated numeric metrics bucket.
 *       properties:
 *         earnings: { type: number, nullable: true, description: Earnings metric (if tracked for this aggregation). }
 *         revenue: { type: number, nullable: true, description: Revenue metric (if tracked for this aggregation). }
 *         gmv: { type: number, nullable: true, description: Gross merchandise value (if tracked). }
 *         count: { type: number, nullable: true, description: Count of events/records in aggregation. }
 *         spent: { type: number, nullable: true, description: Spend metric (if tracked). }
 *         ratingSum: { type: number, nullable: true, description: Sum of ratings. }
 *         ratingCount: { type: number, nullable: true, description: Total number of ratings. }
 *
 *     Analytics:
 *       type: object
 *       description: >
 *         Aggregated analytics entry keyed by (key, type, period).
 *         Used for dashboards and operational insights.
 *       properties:
 *         key:
 *           type: string
 *           description: Aggregation key (e.g., airport code like JFK, city name, concierge id, etc).
 *           example: "JFK"
 *         type:
 *           type: string
 *           description: Enum from config (TYPES_ENUM) defining aggregation dimension.
 *           example: "AIRPORT"
 *         period:
 *           type: string
 *           description: Aggregation bucket identifier (e.g., TOTAL, DAILY, MONTHLY).
 *           example: "TOTAL"
 *         meta:
 *           description: Mixed metadata stored alongside aggregation.
 *           nullable: true
 *           oneOf:
 *             - type: object
 *             - type: array
 *             - type: string
 *             - type: number
 *             - type: boolean
 *         stats:
 *           $ref: "#/components/schemas/AnalyticsStats"
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     Session:
 *       type: object
 *       description: >
 *         User session entry used for tracking activity and token/session metadata.
 *         Useful for "active sessions", "last online", and security auditing.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         user:
 *           $ref: "#/components/schemas/MongoId"
 *         ip:
 *           type: string
 *           nullable: true
 *           description: IP address observed for the session.
 *           example: "203.0.113.10"
 *         userAgent:
 *           type: string
 *           nullable: true
 *           description: User agent string observed for the session.
 *           example: "Mozilla/5.0 ..."
 *         exp:
 *           type: integer
 *           nullable: true
 *           description: Unix time (seconds) when session/token expires (if tracked).
 *           example: 1760000000
 *         lastOnlineAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *           description: Most recent activity timestamp.
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *
 *     WorkExperience:
 *       type: object
 *       description: Work experience block submitted within job applications.
 *       properties:
 *         title: { type: string, example: "Concierge", description: Job title/role name. }
 *         company: { type: string, example: "Sky Greeter", description: Company or organization. }
 *         duration: { type: string, example: "2023 - 2025", description: Date range / duration string. }
 *         details:
 *           type: array
 *           description: Bullet points describing responsibilities/achievements.
 *           items: { type: string }
 *       required: [title, company, duration]
 *
 *     JobApplication:
 *       type: object
 *       description: >
 *         Application submitted for a job posting. Includes applicant contact, address,
 *         resume URL, optional photo, and structured work history.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         job:
 *           $ref: "#/components/schemas/MongoId"
 *           description: Job document id.
 *         jobCode:
 *           type: string
 *           description: Human-friendly job code used by UI and the careers portal.
 *           example: "SG-JOB-000123"
 *
 *         name: { type: string, example: "John Doe", description: Applicant full name. }
 *         email: { type: string, format: email, example: "john@example.com", description: Applicant email. }
 *         phone: { type: string, example: "+1 555 123 4567", description: Applicant phone number. }
 *
 *         residentialAddress: { type: string, example: "123 Main St", description: Applicant street address. }
 *         city: { type: string, example: "New York", description: Applicant city. }
 *         state: { type: string, example: "NY", description: Applicant state/province. }
 *         country: { type: string, example: "USA", description: Applicant country. }
 *
 *         languagesSpoken:
 *           type: array
 *           description: Languages the applicant can communicate in.
 *           items: { type: string }
 *         availability:
 *           type: string
 *           description: Availability statement (e.g., weekdays/weekends).
 *           example: "Weekdays"
 *         proofOfWork:
 *           type: array
 *           description: Portfolio links, references, or proof URLs.
 *           items: { type: string }
 *           example: ["https://portfolio.example.com"]
 *
 *         workExperience:
 *           type: array
 *           description: Structured work experience records.
 *           items:
 *             $ref: "#/components/schemas/WorkExperience"
 *
 *         resumeUrl:
 *           type: string
 *           description: Public URL to the resume file.
 *           example: "https://cdn.worldwidegreeter.com/resume.pdf"
 *         professionalPhotoUrl:
 *           type: string
 *           nullable: true
 *           description: Optional professional photo URL.
 *
 *         status:
 *           type: string
 *           description: Review status used by HR/admin flows.
 *           enum: [New, Shortlisted, Approved, Rejected]
 *           example: "New"
 *         appliedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           description: When the application was submitted.
 *         decisionAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *         decisionNote:
 *           type: string
 *           nullable: true
 *           description: Optional review note explaining the decision.
 *         reviewedBy:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: Admin/reviewer id.
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *     JobApplicationCreate:
 *       type: object
 *       description: Payload used when submitting a job application.
 *       properties:
 *         jobCode: { type: string, example: "SG-JOB-000123" }
 *         name: { type: string, example: "John Doe" }
 *         email: { type: string, format: email, example: "john@example.com" }
 *         phone: { type: string, example: "+1 555 123 4567" }
 *         residentialAddress: { type: string, example: "123 Main St" }
 *         city: { type: string, example: "New York" }
 *         state: { type: string, example: "NY" }
 *         country: { type: string, example: "USA" }
 *         languagesSpoken:
 *           type: array
 *           items: { type: string }
 *         availability: { type: string, example: "Weekdays" }
 *         proofOfWork:
 *           type: array
 *           items: { type: string }
 *         workExperience:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/WorkExperience"
 *         resumeUrl: { type: string }
 *         professionalPhotoUrl: { type: string, nullable: true }
 *
 *
 *     PartnerCompany:
 *       type: object
 *       description: Partner company details submitted in Partner Application.
 *       properties:
 *         name: { type: string, nullable: true, description: Company name. }
 *         email: { type: string, format: email, nullable: true, description: Company contact email. }
 *         phone: { type: string, nullable: true, description: Company contact phone. }
 *         ein: { type: string, nullable: true, description: Company EIN/tax identifier (if collected). }
 *         address: { type: string, nullable: true, description: Company address. }
 *         country: { type: string, nullable: true, description: Company country. }
 *         website: { type: string, nullable: true, description: Company website. }
 *         description: { type: string, nullable: true, description: Company description and background. }
 *         logoUrl: { type: string, nullable: true, description: Public URL of company logo (if uploaded). }
 *
 *     PartnerOwner:
 *       type: object
 *       description: Partner owner/primary contact details.
 *       properties:
 *         fullName: { type: string, nullable: true, description: Owner or main contact full name. }
 *         email: { type: string, format: email, nullable: true, description: Owner email. }
 *         phone: { type: string, nullable: true, description: Owner phone number. }
 *
 *     PartnerService:
 *       type: object
 *       description: Service capabilities submitted by the partner.
 *       properties:
 *         serviceType: { type: string, nullable: true, description: Type/category of service offered. }
 *         areasCovered: { type: string, nullable: true, description: Regions/cities/airports covered. }
 *         fleetDescription: { type: string, nullable: true, description: Fleet description (vehicle classes, etc.). }
 *         numberOfDrivers: { type: integer, nullable: true, description: Approximate number of drivers. }
 *
 *     PartnerAdditional:
 *       type: object
 *       description: Additional operational info and notes for partner onboarding.
 *       properties:
 *         preferredCommunication: { type: string, nullable: true, description: Preferred communication channel. }
 *         yearsInOperation: { type: integer, nullable: true, description: Years in operation. }
 *         notes: { type: string, nullable: true, description: Additional notes. }
 *
 *     PartnerDecision:
 *       type: object
 *       description: Decision record added by admin reviewer.
 *       properties:
 *         status: { type: string, nullable: true, example: "approved", description: Decision status label. }
 *         decidedBy:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: Admin/reviewer id who made the decision.
 *         decidedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *         denialReason: { type: string, nullable: true, description: Reason for denial (if denied). }
 *
 *     PartnerModification:
 *       type: object
 *       description: Modification request state for resubmission/edit-token workflows.
 *       properties:
 *         active: { type: boolean, nullable: true, description: Whether modification request is active. }
 *         lastMessage: { type: string, nullable: true, description: Message sent to the partner for edits. }
 *         requestedBy:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: Admin/reviewer id who requested changes.
 *         requestedAt:
 *           $ref: "#/components/schemas/DateTime"
 *           nullable: true
 *
 *     PartnerApplication:
 *       type: object
 *       description: >
 *         Partner application submitted by limo/chauffeur partners. Supports revision/resubmission flows
 *         via parentApplicationId + revision.
 *       properties:
 *         _id:
 *           $ref: "#/components/schemas/MongoId"
 *         applicationNumber:
 *           type: string
 *           description: Human-friendly application number used by admins.
 *           example: "PA-000102"
 *         parentApplicationId:
 *           $ref: "#/components/schemas/MongoId"
 *           nullable: true
 *           description: If this is a resubmission, points to the original application.
 *         revision:
 *           type: integer
 *           description: Revision number for the application.
 *           example: 1
 *         status:
 *           type: string
 *           description: Application state in the admin workflow.
 *           enum: [pending, approved, modification, denied]
 *           example: "pending"
 *
 *         company:
 *           $ref: "#/components/schemas/PartnerCompany"
 *         owner:
 *           $ref: "#/components/schemas/PartnerOwner"
 *         service:
 *           $ref: "#/components/schemas/PartnerService"
 *         additional:
 *           $ref: "#/components/schemas/PartnerAdditional"
 *
 *         decision:
 *           $ref: "#/components/schemas/PartnerDecision"
 *         modification:
 *           $ref: "#/components/schemas/PartnerModification"
 *
 *         createdAt:
 *           $ref: "#/components/schemas/DateTime"
 *         updatedAt:
 *           $ref: "#/components/schemas/DateTime"
 *
 *     PartnerApplicationCreate:
 *       type: object
 *       description: Payload used when creating/submitting a partner application.
 *       properties:
 *         company:
 *           $ref: "#/components/schemas/PartnerCompany"
 *         owner:
 *           $ref: "#/components/schemas/PartnerOwner"
 *         service:
 *           $ref: "#/components/schemas/PartnerService"
 *         additional:
 *           $ref: "#/components/schemas/PartnerAdditional"
 */
export {};
