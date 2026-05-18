import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { loginReducer } from "../store/slice/auth.slice";
import { buildQueryParams } from "../utils";
import { cursor } from "./pagination/cursor";
import { CACHE_KEYS } from "../../../config";
import { injectUserEndpoints, injectChatEndpoints, injectPartnerApplicationEndpoints, injectSquareEndpoints } from "./endpoints";

export const api = createApi({
  baseQuery: baseQueryWithReauth,
  reducerPath: "api",
  tagTypes: Object.values(CACHE_KEYS),
  endpoints: build => ({
    /** auth */

    googleLogin: build.mutation({
      query: body => ({
        url: "/auth/google",
        method: "POST",
        body,
      }),
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if ("data" in result) dispatch(loginReducer({ user: result.data.data }));
        } catch (err) {}
      },
    }),

    login: build.mutation({
      query: ({ role = "user", ...body }) => ({
        url: `/auth/${role}/login`,
        method: "POST",
        body,
      }),
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if ("data" in result) dispatch(loginReducer({ user: result.data.data }));
        } catch (err) {}
      },
    }),

    customerRegister: build.mutation({
      query: body => ({
        url: "/auth/user/register",
        method: "POST",
        body,
      }),
    }),

    verifyAccount: build.query({
      query: ({ token }) => ({
        url: `/auth/user/verify-account/${token}`,
        method: "GET",
      }),
    }),

    refreshToken: build.mutation({
      query: () => ({
        url: "/auth/session/refresh",
        method: "POST",
      }),
    }),

    logout: build.mutation({
      query: () => ({
        url: "/auth/session/logout",
        method: "POST",
      }),
    }),

    me: build.query({
      query: () => ({
        url: "/auth/session/user",
        method: "GET",
      }),
    }),

    forgotPassword: build.mutation({
      query: ({ role = "user", ...body }) => ({
        url: `/auth/${role}/forgot-password`,
        method: "POST",
        body,
      }),
    }),

    verifyResetPasswordToken: build.query({
      query: ({ token, role = "user" }) => ({
        url: `/auth/${role}/reset-password/verify/${token}`,
        method: "GET",
      }),
    }),

    resetPassword: build.mutation({
      query: ({ role = "user", ...body }) => ({
        url: `/auth/${role}/reset-password`,
        method: "POST",
        body,
      }),
    }),

    changePassword: build.mutation({
      query: body => ({
        url: "/auth/change-password",
        method: "PATCH",
        body,
      }),
    }),

    setup2FA: build.mutation({
      query: () => ({
        url: "/auth/2fa/setup",
        method: "POST",
      }),
    }),

    verify2FA: build.mutation({
      query: body => ({
        url: "/auth/2fa/verify",
        method: "POST",
        body,
      }),
    }),

    disable2FA: build.mutation({
      query: () => ({
        url: "/auth/2fa/disable",
        method: "DELETE",
      }),
    }),

    /** auth: Admin Users Flow */

    getAdminUsers: build.query({
      query: () => ({
        url: "/admin/users",
        method: "GET",
      }),
    }),

    getConcierges: build.query({
      query: (params = {}) => ({
        url: `/admin/users/concierges${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.USERS_LIST],
    }),

    createUser: build.mutation({
      query: body => ({
        url: "/admin/users",
        method: "POST",
        body,
      }),
    }),

    updateUser: build.mutation({
      query: ({ userId, ...rest }) => ({
        url: `/admin/users/${userId}`,
        method: "PATCH",
        body: rest,
      }),
    }),

    resentInviteLink: build.mutation({
      query: ({ userId }) => ({
        url: `/admin/users/${userId}/resend-invite`,
        method: "POST",
      }),
    }),

    deleteUser: build.mutation({
      query: ({ userId }) => ({
        url: `/admin/users/${userId}`,
        method: "DELETE",
      }),
    }),

    exportAdminData: build.query({
      query: () => ({
        url: "/admin/export",
        method: "GET",
        responseHandler: async (response) => response.blob(),
      }),
    }),

    importAdminData: build.mutation({
      query: ({ file }) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/admin/import",
          method: "POST",
          body: formData,
        };
      },
    }),

    resetAdminSystem: build.mutation({
      query: body => ({
        url: "/admin/reset",
        method: "POST",
        body,
      }),
    }),

    /** booking */
    /** Bookings: Customer Flow */

    ...injectUserEndpoints(build),

    getBookingStats: build.query({
      query: () => ({
        url: "/booking/stats",
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getDashboardBookings: build.query({
      query: params => ({
        url: `/booking/dashboard${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getDashboardBookingById: build.query({
      query: ({ id }) => ({
        url: `/booking/dashboard/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.BOOKINGS, id }],
    }),

    rateBooking: build.mutation({
      query: ({ id, rating, recommendation }) => ({
        url: `/booking/${id}/rate`,
        method: "PATCH",
        body: { rating, recommendation },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: CACHE_KEYS.BOOKINGS, id },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
      ],
    }),

    requestCancellation: build.mutation({
      query: ({ id }) => ({
        url: `/booking/${id}/cancellation/request`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: CACHE_KEYS.BOOKINGS, id },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
      ],
    }),

    /** Bookings: Concierge Flow */

    getConciergeStats: build.query({
      query: () => ({
        url: "/booking/concierge-stats",
        method: "GET",
      }),
    }),

    getConciergeAssignments: build.query({
      query: params => ({
        url: `/booking/concierge/assignments${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getConciergeAssignmentById: build.query({
      query: ({ id }) => ({
        url: `/booking/concierge/assignments/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.BOOKINGS, id }],
    }),

    getConciergeAssignmentTracking: build.query({
      query: ({ id }) => ({
        url: `/booking/concierge/assignments/${id}/tracking`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.BOOKINGS, id }],
    }),

    updateConciergeTrackingLocation: build.mutation({
      query: ({ bookingId, latitude, longitude }) => ({
        url: `/booking/${bookingId}/tracking/location`,
        method: "PATCH",
        body: { latitude, longitude },
      }),
      invalidatesTags: (result, error, { bookingId }) => [{ type: CACHE_KEYS.BOOKINGS, id: bookingId }],
    }),

    /** Bookings: Admin Flow */

    getAdminPaymentTransactions: build.query({
      query: params => ({
        url: `/booking/admin/payment-transactions${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getAdminRevenueStats: build.query({
      query: params => ({
        url: `/booking/admin/revenue-stats${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    getAdminBookingDetails: build.query({
      query: ({ id }) => ({
        url: `/booking/${id}/admin-details`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.BOOKINGS, id }],
    }),

    /** Bookings: Shared (Flight Status) */

    getFlightStatus: build.query({
      query: ({ id }) => ({
        url: `/booking/${id}/flight-status`,
        method: "GET",
      }),
    }),

    /** Bookings: Common Flow */

    getBookings: build.query({
      query: params => ({
        url: `/booking${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: result =>
        result?.data
          ? [{ type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" }, ...result.data.map(({ _id }) => ({ type: CACHE_KEYS.BOOKINGS_LIST, id: _id }))]
          : [{ type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" }],
    }),

    getRecentActivityBookings: build.query({
      query: params => ({
        url: `/booking/recentActivity${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getBookingById: build.query({
      query: ({ id, ...params }) => ({
        url: `/booking/${id}${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.BOOKINGS, id }],
    }),

    /** Bookings: Admin Flow */

    getPendingApprovals: build.query({
      query: params => ({
        url: `/booking/pending-approvals${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    updateBooking: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}`,
        method: "PATCH",
        body: rest,
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
      ],
    }),

    modifyBooking: build.mutation({
      query: ({ id, ...body }) => ({
        url: `/booking/${id}/modify`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: CACHE_KEYS.BOOKINGS, id },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
      ],
    }),

    updateBookingStatus: build.mutation({
      query: ({ bookingId, status, subStatus }) => ({
        url: `/booking/${bookingId}/status`,
        method: "PATCH",
        body: { status, subStatus },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    updateBookingPaymentStatus: build.mutation({
      query: ({ bookingId, status, note, receiptId, receiptUrl }) => ({
        url: `/booking/${bookingId}/payment-status`,
        method: "PATCH",
        body: { status, note, receiptId, receiptUrl },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
        CACHE_KEYS.PRICING_LIST,
      ],
    }),

    sendPaymentReceipt: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/send-receipt`,
        method: "POST",
      }),
    }),

    assignBookingToConcierge: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}/assign`,
        method: "POST",
        body: rest,
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
      ],
    }),

    reassignBookingToConcierge: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}/reassign`,
        method: "POST",
        body: rest,
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
      ],
    }),

    getBookingsAwaitingAssignment: build.query({
      query: params => ({
        url: `/booking${buildQueryParams({
          status: "PENDING",
          internalStatus: "AWAITING_ASSIGNMENT",
          ...params,
        })}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    getCancellationRequests: build.query({
      query: params => ({
        url: `/booking/cancellation-requests${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
    }),

    acceptCancellationRequest: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}/cancellation/accept`,
        method: "POST",
        body: rest,
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
      ],
    }),

    rejectCancellationRequest: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}/cancellation/reject`,
        method: "POST",
        body: rest,
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId },
        { type: CACHE_KEYS.BOOKINGS_LIST, id: "LIST" },
      ],
    }),

    approveBooking: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: (result, error, { bookingId }) => [{ type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId }],
    }),

    rejectBooking: build.mutation({
      query: ({ bookingId, reason }) => ({
        url: `/booking/${bookingId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (result, error, { bookingId }) => [{ type: CACHE_KEYS.BOOKINGS_LIST, id: bookingId }],
    }),

    getDispatchBookings: build.query({
      query: params => ({
        url: `/booking/dispatch${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: result =>
        result?.data
          ? [{ type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" }, ...result.data.map(({ _id }) => ({ type: CACHE_KEYS.DISPATCH_BOOKINGS, id: _id }))]
          : [{ type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" }],
      refetchOnFocus: true,
      refetchOnMountOrArgChange: true,
    }),

    updateDispatchStatus: build.mutation({
      query: ({ bookingId, dispatchStatus }) => ({
        url: `/booking/${bookingId}/dispatch-status`,
        method: "PATCH",
        body: { dispatchStatus },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: bookingId },
        { type: CACHE_KEYS.DISPATCH_BOOKINGS, id: "LIST" },
      ],
    }),

    /** Bookings: Concierge Flow */

    acceptBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/accept`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    rejectBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/reject`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    startBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/start`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    updateAssignmentStatus: build.mutation({
      query: ({ bookingId, status, serviceDurationSeconds }) => ({
        url: `/booking/${bookingId}/assignment/status`,
        method: "PATCH",
        body: { status, ...(serviceDurationSeconds !== undefined ? { serviceDurationSeconds } : {}) },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    confirmConciergeSeen: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/client-confirmation`,
        method: "PATCH",
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    flagBookingAssignment: build.mutation({
      query: ({ bookingId, reason }) => ({
        url: `/booking/${bookingId}/assignment/flag`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    reportIssue: build.mutation({
      query: ({ bookingId, category, description }) => ({
        url: `/booking/${bookingId}/report`,
        method: "POST",
        body: { category, description },
      }),
    }),

    rateClient: build.mutation({
      query: ({ bookingId, rating, recommendation }) => ({
        url: `/booking/${bookingId}/rate-client`,
        method: "PATCH",
        body: { rating, recommendation },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    cancelBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/cancel`,
        method: "POST",
      }),
    }),

    toggleLocationSharing: build.mutation({
      query: ({ bookingId, enabled }) => ({
        url: `/booking/${bookingId}/tracking/toggle`,
        method: "PATCH",
        body: { enabled },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: CACHE_KEYS.BOOKINGS, id: bookingId },
      ],
    }),

    assignmentAction: build.mutation({
      query: ({ bookingId, action, ...rest }) => ({
        url: `/booking/${bookingId}/assignment/${action}`,
        method: "POST",
        body: rest,
      }),
    }),

    /** profile */

    getUserProfile: build.query({
      query: ({ id, ...params }) => ({
        url: `/profile/${id}${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.USERS, id }],
    }),

    getConciergeProfile: build.query({
      query: ({ id }) => ({
        url: `/profile/concierges/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, { id }) => [{ type: CACHE_KEYS.USERS, id }],
    }),

    getConciergeJobs: build.query({
      query: ({ id, ...params }) => ({
        url: `/profile/concierges/${id}/jobs${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    getConciergeReviews: build.query({
      query: ({ id, ...params }) => ({
        url: `/profile/concierges/${id}/reviews${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    getConciergePayments: build.query({
      query: ({ id, ...params }) => ({
        url: `/profile/concierges/${id}/payments${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    updateProfile: build.mutation({
      query: body => ({
        url: `/profile`,
        method: "PATCH",
        body,
      }),
    }),

    getProfileVerification: build.query({
      query: () => ({
        url: "/profile/verification",
        method: "GET",
      }),
    }),

    getAllCustomers: build.query({
      query: params => ({
        url: `/profile${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.USERS_LIST],
    }),

    getCustomerProfiles: build.query({
      query: params => ({
        url: `/profile/customers${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.USERS_LIST],
    }),

    getCustomerBookingHistory: build.query({
      query: ({ userId, ...params }) => ({
        url: `/profile/customers/${userId}/bookings${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    getCustomerLastBooking: build.query({
      query: ({ userId }) => ({
        url: `/profile/customers/${userId}/bookings/last`,
        method: "GET",
      }),
    }),

    getCustomerKyc: build.query({
      query: ({ userId }) => ({
        url: `/profile/customers/${userId}/kyc`,
        method: "GET",
      }),
    }),

    flagCustomerAccount: build.mutation({
      query: ({ userId, ...body }) => ({
        url: `/profile/customers/${userId}/flag`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { userId }) => [CACHE_KEYS.USERS_LIST, { type: CACHE_KEYS.USERS, id: userId }],
    }),

    suspendCustomerAccount: build.mutation({
      query: ({ userId, ...body }) => ({
        url: `/profile/customers/${userId}/suspend`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { userId }) => [CACHE_KEYS.USERS_LIST, { type: CACHE_KEYS.USERS, id: userId }],
    }),

    removeCustomerAccount: build.mutation({
      query: ({ userId }) => ({
        url: `/profile/customers/${userId}/remove`,
        method: "DELETE",
      }),
      invalidatesTags: () => [CACHE_KEYS.USERS_LIST],
    }),

    /** profile: Admin Flow */

    getConciergesToAssign: build.query({
      query: params => ({
        url: `/profile/getConciergesToAssign${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.USERS_LIST],
    }),

    /** analytics */

    getKpis: build.query({
      query: () => ({
        url: "/analytics/kpis",
        method: "GET",
      }),
    }),

    getChartAnalytics: build.query({
      query: () => ({
        url: "/analytics/charts",
        method: "GET",
      }),
    }),

    getLeaderboardAnalytics: build.query({
      query: () => ({
        url: "/analytics/leaderboard",
        method: "GET",
      }),
    }),

    getDashboardOverview: build.query({
      query: () => ({
        url: "/analytics/overview",
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST, CACHE_KEYS.USERS_LIST],
    }),

    /** user analytics */

    getUserAnalytics: build.query({
      query: () => ({}),
    }),

    /** payouts */

    getPayoutRequests: build.query({
      query: params => ({
        url: `/payout/requests${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.PAYOUTS_LIST],
      ...cursor(),
    }),

    getPayoutById: build.query({
      query: ({ id }) => ({
        url: `/payout/${id}`,
        method: "GET",
      }),
    }),

    getPayoutMethods: build.query({
      query: () => ({
        url: "/payout/methods",
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.PAYOUT_METHODS_LIST],
    }),

    createPayoutMethod: build.mutation({
      query: body => ({
        url: "/payout/methods",
        method: "POST",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.PAYOUT_METHODS_LIST],
    }),

    setDefaultPayoutMethod: build.mutation({
      query: ({ id }) => ({
        url: `/payout/methods/${id}/default`,
        method: "PATCH",
      }),
      invalidatesTags: () => [CACHE_KEYS.PAYOUT_METHODS_LIST],
    }),

    deletePayoutMethod: build.mutation({
      query: ({ id }) => ({
        url: `/payout/methods/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [CACHE_KEYS.PAYOUT_METHODS_LIST],
    }),

    createPayoutRequest: build.mutation({
      query: body => ({
        url: "/payout/request",
        method: "POST",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.PAYOUTS_LIST, CACHE_KEYS.WALLET],
    }),

    payoutRequestAction: build.mutation({
      query: ({ payoutId, action }) => ({
        url: `/payout/${payoutId}/${action}`,
        method: "PATCH",
      }),
      invalidatesTags: () => [CACHE_KEYS.PAYOUTS_LIST],
    }),

    /** pricing */

    getAllPricing: build.query({
      query: () => ({
        url: "/pricing/",
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.PRICING_LIST],
    }),

    getPricingPolicy: build.query({
      query: () => ({
        url: "/pricing/calculator/policy",
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.PRICING_POLICY],
    }),

    getAirportLocationOptions: build.query({
      query: (params = {}) => ({
        url: `/pricing/calculator/policy/airport-locations${buildQueryParams(params)}`,
        method: "GET",
      }),
    }),

    updatePricing: build.mutation({
      query: ({ id, ...body }) => ({
        url: `/pricing/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.PRICING_LIST],
    }),

    deletePricing: build.mutation({
      query: (id) => ({
        url: `/pricing/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [CACHE_KEYS.PRICING_LIST],
    }),

    updatePricingPolicySection: build.mutation({
      query: ({ section, ...body }) => ({
        url: `/pricing/calculator/policy/${section}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.PRICING_POLICY, CACHE_KEYS.PRICING_LIST],
    }),

    upsertAirportTier: build.mutation({
      query: ({ airportCode, ...body }) => ({
        url: `/pricing/calculator/policy/airport-tiers/${airportCode}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.PRICING_POLICY, CACHE_KEYS.PRICING_LIST],
    }),

    /** services */

    getServicePrice: build.query({
      query: ({ serviceType, noOfAdults }) => ({
        url: `/service/getPrice/${serviceType}/${noOfAdults}`,
        method: "GET",
      }),
    }),

    /** notifications */

    getNotifications: build.query({
      query: params => ({
        url: `/notification${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.NOTIFICATIONS_LIST],
      ...cursor(),
    }),

    getUnreadCount: build.query({
      query: params => ({
        url: `/notification/unread-count${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.NOTIFICATIONS_COUNT],
      serializeQueryArgs: ({ endpointName }) => endpointName,
    }),

    markOneRead: build.mutation({
      query: ({ notificationId }) => ({
        url: `/notification/${notificationId}/read`,
        method: "PATCH",
      }),
    }),

    markAllRead: build.mutation({
      query: () => ({
        url: `/notification/read-all`,
        method: "PATCH",
      }),
      invalidatesTags: () => [CACHE_KEYS.NOTIFICATIONS_LIST, CACHE_KEYS.NOTIFICATIONS_COUNT],
    }),

    /** sessions */

    getAllSessions: build.query({
      query: () => ({
        url: "/sessions",
        method: "GET",
      }),
    }),

    endAllSessions: build.mutation({
      query: () => ({
        url: "/sessions/end-all",
        method: "POST",
      }),
    }),

    /** wallet: concierge */

    getWallet: build.query({
      query: () => ({
        url: `/wallet`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.WALLET],
    }),

    /** blog */

    getBlogPosts: build.query({
      query: params => ({
        url: `/blog/posts${buildQueryParams(params)}`,
        method: "GET",
      }),
      transformResponse: res => res?.data || { items: [], pagination: { totalPages: 1, currentPage: 1 } },
    }),

    getRecentBlogPosts: build.query({
      query: params => ({
        url: `/blog/posts/recent${buildQueryParams(params)}`,
        method: "GET",
      }),
      transformResponse: res => res?.data || [],
    }),

    getBlogPostBySlug: build.query({
      query: ({ slug }) => ({
        url: `/blog/posts/${slug}`,
        method: "GET",
      }),
      transformResponse: res => res?.data || null,
    }),

    /** Chat */
    ...injectChatEndpoints(build),

    initSupportChat: build.mutation({
      query: () => ({
        url: "/chat/support",
        method: "POST",
      }),
    }),

    sendChatMessage: build.mutation({
      query: body => ({
        url: "/chat/message",
        method: "POST",
        body,
      }),
    }),

    markChatRead: build.mutation({
      query: body => ({
        url: "/chat/message/read",
        method: "POST",
        body,
      }),
    }),

    /** Concierge Applications */
    getConciergeApplications: build.query({
      query: () => ({
        url: "/concierge-applications",
        method: "GET",
      }),
    }),

    applyConcierge: build.mutation({
      query: body => ({
        url: "/concierge-applications/apply",
        method: "POST",
        body,
      }),
    }),

    approveConciergeApplication: build.mutation({
      query: ({ id }) => ({
        url: `/concierge-applications/${id}/approve`,
        method: "PATCH",
      }),
    }),

    rejectConciergeApplication: build.mutation({
      query: ({ id }) => ({
        url: `/concierge-applications/${id}/reject`,
        method: "PATCH",
      }),
    }),

    /** Jobs (Admin) */

    getJobs: build.query({
      query: (params = {}) => ({
        url: `/jobs${buildQueryParams(params)}`,
        method: "GET",
      }),
      transformResponse: res => {
        // expected backend: { message, data }
        // sometimes: { message, data: { data: [] } }
        const data =
          (Array.isArray(res?.data) && res.data) ||
          (Array.isArray(res?.data?.items) && res.data.items) ||
          (Array.isArray(res?.data?.data) && res.data.data) ||
          [];
        return data; // return array directly
      },
      providesTags: result => [{ type: CACHE_KEYS.JOBS_LIST }, ...(result || []).map(j => ({ type: CACHE_KEYS.JOBS, id: j.jobCode || j._id }))],
    }),

    getJobsKpis: build.query({
      query: (params = {}) => ({
        url: `/jobs/kpis`,
        method: "GET",
      }),
    }),

    createJob: build.mutation({
      query: body => ({
        url: `/jobs`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [CACHE_KEYS.JOBS_LIST],
    }),

    updateJob: build.mutation({
      query: ({ jobCode, body }) => ({
        url: `/jobs/${jobCode}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (r, e, { jobCode }) => [CACHE_KEYS.JOBS_LIST, { type: CACHE_KEYS.JOBS, id: jobCode }],
    }),

    updateJobStatus: build.mutation({
      query: ({ jobCode, status }) => ({
        url: `/jobs/${jobCode}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (r, e, { jobCode }) => [CACHE_KEYS.JOBS_LIST, { type: CACHE_KEYS.JOBS, id: jobCode }],
    }),

    /** Job Applications (Admin) */

    getJobApplicationsByJobCode: build.query({
      query: ({ jobCode, ...params }) => ({
        url: `/job-applications${buildQueryParams({ jobCode, ...params })}`,
        method: "GET",
      }),
      providesTags: (result, error, { jobCode }) => [{ type: CACHE_KEYS.JOB_APPLICATIONS_LIST, id: jobCode }],
    }),

    updateJobApplicationStatus: build.mutation({
      query: ({ id, status, decisionNote }) => ({
        url: `/job-applications/${id}/status`,
        method: "PATCH",
        body: { status, decisionNote },
      }),
      invalidatesTags: () => [CACHE_KEYS.JOB_APPLICATIONS_LIST],
    }),
    getJobByCode: build.query({
      query: jobCode => ({
        url: `/jobs/${jobCode}`,
        method: "GET",
      }),
      // backend might return { message, data } OR { data: job }
      transformResponse: res => res?.data?.data || res?.data || res,
      providesTags: (result, error, jobCode) => [{ type: CACHE_KEYS.JOBS, id: jobCode }],
    }),

    /** Jobs (Public / Careers) */

    getPublicJobs: build.query({
      query: () => ({
        url: `/jobs/public`,
        method: "GET",
      }),
      transformResponse: res => {
        return res?.data?.items || [];
      },
    }),

    getPublicJobByCode: build.query({
      query: jobCode => ({
        url: `/jobs/public/${jobCode}`,
        method: "GET",
      }),
      transformResponse: res => res?.data?.data || res?.data || res,
    }),

    /** ADMIN: Partner Applications */
    ...injectPartnerApplicationEndpoints(build),

    /** ADMIN: Square */
    ...injectSquareEndpoints(build),
  }),
});

export const {
  util: apiUtil,
  endpoints: apiEndpoints,

  /** auth */

  useGoogleLoginMutation,
  useLoginMutation,
  useCustomerRegisterMutation,
  useLazyVerifyAccountQuery,
  useRefreshTokenMutation,
  useLogoutMutation,
  useMeQuery,
  useForgotPasswordMutation,
  useLazyVerifyResetPasswordTokenQuery,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useSetup2FAMutation,
  useVerify2FAMutation,
  useDisable2FAMutation,

  /** admin users */

  useGetConciergesQuery,
  useGetAdminUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useResentInviteLinkMutation,
  useDeleteUserMutation,
  useLazyExportAdminDataQuery,
  useImportAdminDataMutation,
  useResetAdminSystemMutation,

  /** booking */

  useGetBookingAddOnsQuery,
  useQuoteBookingMutation,
  useValidateFlightMutation,
  useCreateBookingMutation,
  useLazyGetBookingStatusQuery,
  useGetBookingTrackingQuery,
  useGetBookingStatsQuery,
  useGetDashboardBookingsQuery,
  useGetDashboardBookingByIdQuery,
  useRateBookingMutation,
  useRequestCancellationMutation,
  useGetConciergeStatsQuery,
  useGetConciergeAssignmentsQuery,
  useGetConciergeAssignmentByIdQuery,
  useGetConciergeAssignmentTrackingQuery,
  useGetAdminPaymentTransactionsQuery,
  useGetAdminRevenueStatsQuery,
  useGetAdminBookingDetailsQuery,
  useGetFlightStatusQuery,
  useLazyGetFlightStatusQuery,
  useGetBookingsQuery,
  useGetRecentActivityBookingsQuery,
  useGetBookingByIdQuery,
  useAssignBookingToConciergeMutation,
  useReassignBookingToConciergeMutation,
  useGetCancellationRequestsQuery,
  useAcceptCancellationRequestMutation,
  useRejectCancellationRequestMutation,
  useAcceptBookingAssignmentMutation,
  useRejectBookingAssignmentMutation,
  useStartBookingAssignmentMutation,
  useUpdateAssignmentStatusMutation,
  useConfirmConciergeSeenMutation,
  useFlagBookingAssignmentMutation,
  useReportIssueMutation,
  useRateClientMutation,
  useCancelBookingAssignmentMutation,
  useToggleLocationSharingMutation,
  useUpdateConciergeTrackingLocationMutation,
  useAssignmentActionMutation,
  useUpdateBookingMutation,
  useModifyBookingMutation,
  useUpdateBookingStatusMutation,
  useUpdateBookingPaymentStatusMutation,
  useSendPaymentReceiptMutation,
  useGetPendingApprovalsQuery,
  useApproveBookingMutation,
  useRejectBookingMutation,
  useGetDispatchBookingsQuery,
  useUpdateDispatchStatusMutation,
  useGetBookingsAwaitingAssignmentQuery,

  /** profile */

  useGetUserProfileQuery,
  useGetConciergeProfileQuery,
  useGetConciergeJobsQuery,
  useGetConciergeReviewsQuery,
  useGetConciergePaymentsQuery,
  useUpdateProfileMutation,
  useGetProfileVerificationQuery,
  useGetAllCustomersQuery,
  useGetCustomerProfilesQuery,
  useGetCustomerBookingHistoryQuery,
  useGetCustomerLastBookingQuery,
  useGetCustomerKycQuery,
  useFlagCustomerAccountMutation,
  useSuspendCustomerAccountMutation,
  useRemoveCustomerAccountMutation,
  useGetConciergesToAssignQuery,

  /** analytics */
  useGetKpisQuery,
  useGetChartAnalyticsQuery,
  useGetLeaderboardAnalyticsQuery,
  useGetDashboardOverviewQuery,

  /** user analytics */

  useGetUserAnalyticsQuery,

  /** payouts */
  useGetPayoutRequestsQuery,
  useGetPayoutByIdQuery,
  useGetPayoutMethodsQuery,
  useCreatePayoutMethodMutation,
  useSetDefaultPayoutMethodMutation,
  useDeletePayoutMethodMutation,
  useCreatePayoutRequestMutation,
  usePayoutRequestActionMutation,

  /** pricing */
  useGetAllPricingQuery,
  useGetAirportLocationOptionsQuery,
  useGetPricingPolicyQuery,
  useUpdatePricingMutation,
  useDeletePricingMutation,
  useUpdatePricingPolicySectionMutation,
  useUpsertAirportTierMutation,

  /** services */
  useGetServicePriceQuery,

  /** notifications */

  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllReadMutation,
  useMarkOneReadMutation,

  /** sessions */

  useGetAllSessionsQuery,
  useEndAllSessionsMutation,

  /** wallet */

  useGetWalletQuery,

  /** blog */

  useGetBlogPostsQuery,
  useGetRecentBlogPostsQuery,
  useGetBlogPostBySlugQuery,

  /** chat */
  useGetConversationByIdQuery,
  useInitChatMutation,
  useInitSupportChatMutation,
  useSendChatMessageMutation,
  useMarkChatReadMutation,
  useGetInboxQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkReadMutation,

  useGetConciergeApplicationsQuery,
  useApplyConciergeMutation,
  useApproveConciergeApplicationMutation,
  useRejectConciergeApplicationMutation,

  useGetJobsQuery,
  useGetJobsKpisQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useUpdateJobStatusMutation,
  useGetJobApplicationsByJobCodeQuery,
  useUpdateJobApplicationStatusMutation,
  useGetJobByCodeQuery,
  useGetPublicJobsQuery,
  useGetPublicJobByCodeQuery,

  /** Partner Applications */

  useGetApprovedPartnersQuery,
  useListPartnerApplicationsQuery,
  useGetPartnerApplicationKpisQuery,
  useGetPartnerApplicationDetailsQuery,
  useApprovePartnerApplicationMutation,
  useDenyPartnerApplicationMutation,
  useRequestModificationPartnerApplicationMutation,
  useDeletePartnerApplicationMutation,

  /** ADMIN: Square */

  useGetSquareStatusQuery,
  useLazyGetSquareAuthorizeUrlQuery,
  useConnectSquareMutation,
  useDisconnectSquareMutation,
} = api;

export { cursor } from "./pagination/cursor";
export * from "./endpoints/index.js";
