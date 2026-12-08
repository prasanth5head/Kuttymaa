import { useEffect } from "react";
import { trackPageView } from "../analytics";

/**
 * Listens for browser navigation changes (`popstate` / `hashchange`)
 * and records initial + SPA route page views without duplicating StrictMode calls.
 */
export default function AnalyticsBootstrap() {
  useEffect(() => {
    const handlePageChange = () => trackPageView();
    trackPageView();

    window.addEventListener("popstate", handlePageChange);
    window.addEventListener("hashchange", handlePageChange);

    return () => {
      window.removeEventListener("popstate", handlePageChange);
      window.removeEventListener("hashchange", handlePageChange);
    };
  }, []);

  return null;
}
