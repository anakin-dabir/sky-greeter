export const injectUserEndpoints = build => ({
  getBookingAddOns: build.query({
    query: () => ({
      url: "/booking/add-ons",
      method: "GET",
    }),
  }),

  quoteBooking: build.mutation({
    query: body => ({
      url: "/booking/quote",
      method: "POST",
      body,
    }),
  }),

  validateFlight: build.mutation({
    query: body => ({
      url: "/booking/validate-flight",
      method: "POST",
      body,
    }),
  }),

  createBooking: build.mutation({
    query: body => ({
      url: "/booking",
      method: "POST",
      body,
    }),
  }),

  getBookingStatus: build.query({
    query: ({ id }) => ({
      url: `/booking/status/${id}`,
      method: "GET",
    }),
  }),

  getBookingTracking: build.query({
    query: ({ id }) => ({
      url: `/booking/${id}/tracking`,
      method: "GET",
    }),
  }),

  requestCancellation: build.mutation({
    query: ({ bookingId }) => ({
      url: `/booking/${bookingId}/cancellation/request`,
      method: "POST",
    }),
  }),

  rateBooking: build.mutation({
    query: ({ bookingId, ...rest }) => ({
      url: `/booking/${bookingId}/rate`,
      method: "PATCH",
      body: rest,
    }),
  }),
});
