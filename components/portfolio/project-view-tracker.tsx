"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ProjectViewTracker({ slug, city }: { slug: string; city: string }) {
  useEffect(() => {
    track("project_viewed", { slug, city });
  }, [slug, city]);

  return null;
}
