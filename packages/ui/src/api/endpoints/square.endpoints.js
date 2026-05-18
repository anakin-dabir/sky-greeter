import { CACHE_KEYS } from "../../../../config/src/config/cache-key.config";

export const injectSquareEndpoints = builder => ({
  getSquareStatus: builder.query({
    query: () => ({ url: "/square/status", method: "GET" }),
    providesTags: [CACHE_KEYS.SQUARE],
  }),

  getSquareAuthorizeUrl: builder.query({
    query: () => "/square/authorize-url",
  }),

  connectSquare: builder.mutation({
    query: body => ({
      url: "/square/connect",
      method: "POST",
      body,
    }),
    invalidatesTags: [CACHE_KEYS.SQUARE],
  }),

  disconnectSquare: builder.mutation({
    query: () => ({
      url: "/square/disconnect",
      method: "POST",
    }),
    invalidatesTags: [CACHE_KEYS.SQUARE],
  }),
});
