import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem("dg_session_id");
  if (!sessionId) {
    sessionId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem("dg_session_id", sessionId);
  }
  return sessionId;
};

export const trackVisit = (path: string, eventType = "page_view") => {
  const payload = {
    path,
    event_type: eventType,
    session_id: getSessionId(),
    referrer: document.referrer || "",
    screen_width: window.innerWidth,
    screen_height: window.innerHeight,
    timestamp: new Date().toISOString(),
  };

  fetch(`${API_BASE_URL}/api/visits/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Backend may be offline
  });
};

export const RouteVisitTracker = () => {
  const location = useLocation();

  useEffect(() => {
    trackVisit(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  return null;
};