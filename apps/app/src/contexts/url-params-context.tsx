"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface URLParamsContextType {
  chatDefaultOpen: boolean;
}

const URLParamsContext = createContext<URLParamsContextType>({
  chatDefaultOpen: false,
});

function URLParamsProviderInner({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const [chatDefaultOpen, setChatDefaultOpen] = useState(false);

  useEffect(() => {
    setChatDefaultOpen(searchParams?.get("chat") === "open");
  }, [searchParams]);

  return (
    <URLParamsContext.Provider value={{ chatDefaultOpen }}>
      {children}
    </URLParamsContext.Provider>
  );
}

/**
 * Provides URL parameters to context consumers.
 */
export const URLParamsProvider = ({ children }: { children: ReactNode }) => {
  return (
    <Suspense fallback={<div />}>
      <URLParamsProviderInner>{children}</URLParamsProviderInner>
    </Suspense>
  );
};

export const useURLParams = () => useContext(URLParamsContext);
