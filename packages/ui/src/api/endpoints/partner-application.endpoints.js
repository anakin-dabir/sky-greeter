import { buildQueryParams } from "../../utils/buildQueryParams";

export const injectPartnerApplicationEndpoints = builder => ({
  // --- PUBLIC ENDPOINTS ---
  getApprovedPartners: builder.query({
    query: () => "/partner-applications/approved",
  }),

  // --- ADMIN ENDPOINTS ---
  listPartnerApplications: builder.query({
    query: params => ({ url: `/partner-applications${buildQueryParams(params)}` }),
    //     providesTags: result =>
    //       result ? [...result.data.map(({ _id }) => ({ type: "PartnerApplication", id: _id })), "PartnerApplication"] : ["PartnerApplication"],
  }),

  getPartnerApplicationKpis: builder.query({
    query: () => "/partner-applications/kpis",
    // providesTags: ["KPIs"],
  }),

  getPartnerApplicationDetails: builder.query({
    query: ({ id }) => `/partner-applications/${id}`,
    // providesTags: (result, error, id) => [{ type: "PartnerApplication", id }],
  }),

  approvePartnerApplication: builder.mutation({
    query: ({ id }) => ({
      url: `/partner-applications/${id}/approve`,
      method: "POST",
    }),
    // invalidatesTags: (result, error, id) => [{ type: "PartnerApplication", id }, "KPIs"],
  }),

  denyPartnerApplication: builder.mutation({
    query: ({ id, ...body }) => ({
      url: `/partner-applications/${id}/deny`,
      method: "POST",
      body,
    }),
    // invalidatesTags: (result, error, { id }) => [{ type: "PartnerApplication", id }, "KPIs"],
  }),

  requestModificationPartnerApplication: builder.mutation({
    query: ({ id, ...body }) => ({
      url: `/partner-applications/${id}/request-modification`,
      method: "POST",
      body,
    }),
    // invalidatesTags: (result, error, { id }) => [{ type: "PartnerApplication", id }, "KPIs"],
  }),

  deletePartnerApplication: builder.mutation({
    query: ({ id }) => ({
      url: `/partner-applications/${id}`,
      method: "DELETE",
    }),
  }),
});
