// @ts-nocheck

import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { loginReducer } from "@ui/store/slice";
import { buildQueryParams } from "@ui/utils/buildQueryParams";
import { injectChatEndpoints, injectUserEndpoints } from "@ui/api/endpoints";
import { cursor } from "@ui/api/pagination/cursor.js";
import { CACHE_KEYS } from "@config/config/cache-key.config";
import * as SecureStore from "expo-secure-store";

export const api = createApi({
  baseQuery: baseQueryWithReauth,
  reducerPath: "api",
  // @ts-ignore
  tagTypes: Object.values(CACHE_KEYS),
  endpoints: build => ({
    /** auth */

    googleLogin: build.mutation({
      query: body => ({
        url: "/auth/app/google",
        method: "POST",
        body,
      }),
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if ("data" in result) {
            const data = result?.data?.data;
            dispatch(loginReducer({ user: data?.user, accessToken: data?.accessToken }));
            if (data?.refreshToken) await SecureStore.setItemAsync("refreshToken", data.refreshToken);
          }
        } catch (err) {}
      },
    }),

    login: build.mutation({
      query: ({ role = "user", ...body }) => ({
        url: `/auth/app/${role}/login`,
        method: "POST",
        body,
      }),
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if ("data" in result) {
            const data = result?.data?.data;
            dispatch(loginReducer({ user: data?.user, accessToken: data?.accessToken }));
            if (data?.refreshToken) await SecureStore.setItemAsync("refreshToken", data.refreshToken);
          }
        } catch (err) {}
      },
    }),

    register: build.mutation({
      query: body => ({
        url: "/auth/app/register",
        method: "POST",
        body,
      }),
    }),

    verifyAccount: build.mutation({
      query: body => ({
        url: `/auth/app/verify-otp`,
        method: "POST",
        body,
      }),
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if ("data" in result) {
            const data = result?.data?.data;
            dispatch(loginReducer({ user: data?.user, accessToken: data?.accessToken }));
            if (data?.refreshToken) await SecureStore.setItemAsync("refreshToken", data.refreshToken);
          }
        } catch (err) {}
      },
    }),

    resendOtp: build.mutation({
      query: body => ({
        url: `/auth/app/resend-otp`,
        method: "POST",
        body,
      }),
    }),

    refreshToken: build.mutation({
      query: () => ({
        url: "/auth/app/session/refresh",
        method: "POST",
      }),
    }),

    logout: build.mutation({
      query: body => ({
        url: "/auth/app/session/logout",
        method: "POST",
        body,
      }),
    }),

    me: build.query({
      query: () => ({
        url: "/auth/app/session/user",
        method: "GET",
      }),
    }),

    forgotPassword: build.mutation({
      query: body => ({
        url: "/auth/app/forgot-password",
        method: "POST",
        body,
      }),
    }),

    verifyResetPasswordOTP: build.mutation({
      query: body => ({
        url: `/auth/app/reset-password/verify-otp`,
        method: "POST",
        body,
      }),
    }),

    resetPassword: build.mutation({
      query: body => ({
        url: "/auth/app/reset-password",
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

    syncPushToken: build.mutation({
      query: data => ({
        url: "/auth/app/push-token",
        method: "POST",
        body: data,
      }),
    }),

    /** auth: Admin Users Flow */

    getAdminUsers: build.query({
      query: () => ({
        url: "/admin/users",
        method: "GET",
      }),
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

    /** booking */
    /** Bookings: Customer Flow */

    ...injectUserEndpoints(build),
    initSupportChat: build.mutation({
      query: () => ({
        url: "/chat/support",
        method: "POST",
      }),
    }),

    createBooking: build.mutation({
      query: body => ({
        url: "/booking/app",
        method: "POST",
        body,
      }),
    }),

    /** Bookings: Common Flow */

    getBookings: build.query({
      query: params => ({
        url: `/booking${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.BOOKINGS_LIST],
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

    updateBooking: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}`,
        method: "PATCH",
        body: rest,
      }),
    }),

    assignBookingToConcierge: build.mutation({
      query: ({ bookingId, ...rest }) => ({
        url: `/booking/${bookingId}/assign`,
        method: "POST",
        body: rest,
      }),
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
    }),

    /** Bookings: Concierge Flow */

    acceptBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/accept`,
        method: "POST",
      }),
    }),

    rejectBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/reject`,
        method: "POST",
      }),
    }),

    cancelBookingAssignment: build.mutation({
      query: ({ bookingId }) => ({
        url: `/booking/${bookingId}/assignment/cancel`,
        method: "POST",
      }),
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

    updateProfile: build.mutation({
      query: body => ({
        url: `/profile`,
        method: "PATCH",
        body,
      }),
    }),

    getAllCustomers: build.query({
      query: params => ({
        url: `/profile${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.USERS_LIST],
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

    /** user analytics */

    /** payouts */

    getPayoutRequests: build.query({
      query: params => ({
        url: `/payout/requests${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: () => [CACHE_KEYS.PAYOUTS_LIST],
      ...cursor(),
    }),

    createPayoutRequest: build.mutation({
      query: body => ({
        url: "/payout/request",
        method: "POST",
        body,
      }),
    }),

    payoutRequestAction: build.mutation({
      query: ({ payoutId, action }) => ({
        url: `/payout/${payoutId}/${action}`,
        method: "PATCH",
      }),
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

    /** chat */
    ...injectChatEndpoints(build),

    /** map */
    calculateRoute: build.mutation({
      query: body => ({
        url: "/map/calculate-route",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  util: apiUtil,
  endpoints: apiEndpoints,

  /** auth */

  useGoogleLoginMutation,
  useLoginMutation,
  useRegisterMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useResendOtpMutation,
  useVerifyAccountMutation,
  useVerifyResetPasswordOTPMutation,
  useSyncPushTokenMutation,

  /** admin users */

  useGetAdminUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useResentInviteLinkMutation,

  /** booking */

  useQuoteBookingMutation,
  useCreateBookingMutation,
  useLazyGetBookingStatusQuery,
  useGetBookingsQuery,
  useGetRecentActivityBookingsQuery,
  useGetBookingByIdQuery,
  useRequestCancellationMutation,
  useAssignBookingToConciergeMutation,
  useGetCancellationRequestsQuery,
  useAcceptCancellationRequestMutation,
  useAcceptBookingAssignmentMutation,
  useRejectBookingAssignmentMutation,
  useCancelBookingAssignmentMutation,
  useAssignmentActionMutation,
  useUpdateBookingMutation,
  useRateBookingMutation,

  /** profile */

  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useGetAllCustomersQuery,
  useGetConciergesToAssignQuery,

  /** analytics */
  useGetKpisQuery,
  useGetChartAnalyticsQuery,
  useGetLeaderboardAnalyticsQuery,

  /** user analytics */

  useGetUserAnalyticsQuery,

  /** payouts */
  useGetPayoutRequestsQuery,
  useCreatePayoutRequestMutation,
  usePayoutRequestActionMutation,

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

  /** chat */
  useGetConversationByIdQuery,
  useInitChatMutation,
  useGetInboxQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkReadMutation,

  /** map */
  useCalculateRouteMutation,
} = api;
