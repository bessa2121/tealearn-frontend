import { createContext, useContext, useEffect, useState } from "react";

import { HIDE_LOADER_EVENT, SHOW_LOADER_EVENT } from "@/utils/loader-events";

interface LoadingContextData {
  loading: boolean;
  showLoader: () => void;
  hideLoader: () => void;
}

const LoadingContext = createContext<LoadingContextData>(
  {} as LoadingContextData
);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const show = () => setLoading(true);
    const hide = () => setLoading(false);

    window.addEventListener(SHOW_LOADER_EVENT, show);
    window.addEventListener(HIDE_LOADER_EVENT, hide);

    return () => {
      window.removeEventListener(SHOW_LOADER_EVENT, show);
      window.removeEventListener(HIDE_LOADER_EVENT, hide);
    };
  }, []);

  return (
    <LoadingContext.Provider
      value={{
        loading,
        showLoader: () => setLoading(true),
        hideLoader: () => setLoading(false),
      }}
    >
      {children}
    </LoadingContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLoading() {
  return useContext(LoadingContext);
}
