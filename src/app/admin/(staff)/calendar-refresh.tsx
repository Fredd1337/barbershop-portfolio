"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const refreshInterval = 60_000;

export function CalendarRefresh() {
  const router = useRouter();

  useEffect(() => {
    function refreshVisibleCalendar() {
      if (document.visibilityState === "visible") router.refresh();
    }

    const timer = window.setInterval(refreshVisibleCalendar, refreshInterval);
    document.addEventListener("visibilitychange", refreshVisibleCalendar);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshVisibleCalendar);
    };
  }, [router]);

  return null;
}
