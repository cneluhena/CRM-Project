// src/hooks/useApi.ts

import { useState, useCallback } from "react";
import { AxiosError, AxiosResponse } from "axios";
import { useLoading } from "@/contexts/LoadingContext";

/**
 * Generic hook to call an async API function with loading/error state management.
 *
 * Usage:
 *   const { execute, data, loading, error } = useApi(getCompanies);
 *   useEffect(() => { execute({ search: "acme" }); }, []);
 */
export function useApi<
  TResponse,
  TArgs extends unknown[] = unknown[]
>(
  apiFn: (...args: TArgs) => Promise<AxiosResponse<TResponse>>
) {
  const [data, setData] = useState<TResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // attempt to grab loading context functions once per hook
  let addRequest: (() => void) | undefined;
  let removeRequest: (() => void) | undefined;
  try {
    const ctx = useLoading();
    addRequest = ctx.addRequest;
    removeRequest = ctx.removeRequest;
  } catch (_e) {
    // provider missing, will operate locally only
  }

  const execute = useCallback(
    async (...args: TArgs): Promise<TResponse> => {
      setLoading(true);
      setError(null);

      if (addRequest) addRequest();

      try {
        const res = await apiFn(...args);
        setData(res.data);
        return res.data;
      } catch (err) {
        const axiosError = err as AxiosError<any>;

        const msg =
          axiosError.response?.data?.detail ||
          axiosError.response?.data ||
          axiosError.message ||
          "Unexpected error";

        setError(typeof msg === "string" ? msg : JSON.stringify(msg));
        throw err;
      } finally {
        if (removeRequest) removeRequest();
        setLoading(false);
      }
    },
    [apiFn]
  );

  return { execute, data, loading, error, setData };
}