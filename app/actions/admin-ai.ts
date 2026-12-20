"use server";

import { requireAuth } from "@/lib/auth/permissions";
import { getAiUsageStats, setManualKillSwitch, isKillSwitchActive } from "@/lib/ai/rate-limit";

export async function getAiStatsAction() {
  await requireAuth(["owner", "manager"]);
  const stats = getAiUsageStats();
  return {
    success: true,
    stats,
  };
}

export async function toggleAiKillSwitchAction(targetState: boolean) {
  await requireAuth(["owner"]);

  setManualKillSwitch(targetState);
  const currentStatus = isKillSwitchActive();

  return {
    success: true,
    killSwitchActive: currentStatus.active,
  };
}
