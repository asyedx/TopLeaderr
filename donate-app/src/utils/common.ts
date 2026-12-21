import { BASE_URL } from "@/constants";

export function fetchAbsolute(
  fetch: (
    input: string | URL | globalThis.Request,
    init?: RequestInit
  ) => Promise<Response>
) {
  try {
    return (baseUrl: any) =>
      (url: string | URL | Request, ...otherParams: any) =>
        url.toString().startsWith("/")
          ? fetch(baseUrl + url, ...otherParams)
          : fetch(url, ...otherParams);
  } catch (error: unknown) {
    throw error;
  }
}

export const fetchApi = fetchAbsolute(fetch)(BASE_URL);
