import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { subscribe as subscribeLoadingTracker } from "@/lib/loadingTracker";

type LoadingContextValue = {
  isLoading: boolean;
  addRequest: () => void;
  removeRequest: () => void;
};

const LoadingContext = createContext<LoadingContextValue | undefined>(undefined);

export const LoadingProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [trackerCount, setTrackerCount] = useState(0);
  const [manualCount, setManualCount] = useState(0);

  // subscribe to global tracker (axios) updates
  useEffect(() => {
    const unsub = subscribeLoadingTracker((count) => {
      setTrackerCount(count);
    });
    return () => unsub();
  }, []);

  const addRequest = useCallback(() => setManualCount((c) => c + 1), []);
  const removeRequest = useCallback(
    () => setManualCount((c) => Math.max(0, c - 1)),
    []
  );

  const combined = trackerCount + manualCount;

  const value = useMemo(
    () => ({ isLoading: combined > 0, addRequest, removeRequest }),
    [combined, addRequest, removeRequest]
  );

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
};

export function useLoading() {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error("useLoading must be used within LoadingProvider");
  return ctx;
}

export default LoadingContext;
