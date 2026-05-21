import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";

const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_WEB_SERVER_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    return headers;
  },
});

const handleLogout = async () => {
  if (typeof window !== "undefined") {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_WEB_SERVER_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.clear();
      sessionStorage.clear();

      window.location.href = "/login";
    }
  }
};

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);

  if (
    result.error &&
    (result.error.status === 401 || result.error.status === 498)
  ) {
    const errorData = result.error.data as any;

    if (
      errorData?.error === "TOKEN_EXPIRED" ||
      errorData?.details?.error === "TOKEN_EXPIRED"
    ) {
      if (!mutex.isLocked()) {
        const release = await mutex.acquire();

        try {
          const refreshResult = await baseQuery(
            {
              url: "/auth/refresh/token",
              method: "POST",
            },
            api,
            extraOptions
          );

          if (refreshResult.data) {
            result = await baseQuery(args, api, extraOptions);
          } else {
            await handleLogout();
          }
        } finally {
          release();
        }
      } else {
        await mutex.waitForUnlock();
        result = await baseQuery(args, api, extraOptions);
      }
    } else {
      await handleLogout();
    }
  }

  if (result.error && result.error.status === 403) {
    console.warn("Access forbidden:", result.error);
  }

  return result;
};
