import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./base-query";

const ApiServices = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  tagTypes: ["PROFILE", "USERS" , "PROFILE_PICTURE", "JOBS", "PROPOSALS", "BOOKMARKS", "CONTRACTS", "ASSIGNMENTS", "RESULTS"],
});

export default ApiServices;

