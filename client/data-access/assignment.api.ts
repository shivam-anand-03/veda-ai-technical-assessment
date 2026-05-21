import ApiServices from "./api";

export const assignmentApi = ApiServices.injectEndpoints({
  endpoints: (builder) => ({
    getAssignments: builder.query({
      query: (search?: string) => ({
        url: "/assignments",
        params: search ? { search } : undefined,
      }),
      providesTags: ["ASSIGNMENTS"],
    }),
    getAssignment: builder.query({
      query: (id: string) => `/assignments/${id}`,
      providesTags: (result, error, id) => [{ type: "ASSIGNMENTS", id }],
    }),
    createAssignment: builder.mutation({
      query: (formData: FormData) => ({
        url: "/assignments/create",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["ASSIGNMENTS"],
    }),
    deleteAssignment: builder.mutation({
      query: (id: string) => ({
        url: `/assignments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ASSIGNMENTS"],
    }),
    submitResult: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/assignments/${id}/submit`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "RESULTS", id },
        { type: "ASSIGNMENTS", id },
      ],
    }),
    getResults: builder.query({
      query: (id: string) => `/assignments/${id}/results`,
      providesTags: (result, error, id) => [{ type: "RESULTS", id }],
    }),
  }),
});

export const {
  useGetAssignmentsQuery,
  useGetAssignmentQuery,
  useCreateAssignmentMutation,
  useDeleteAssignmentMutation,
  useSubmitResultMutation,
  useGetResultsQuery,
} = assignmentApi;
