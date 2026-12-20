"use client";

import React, { useState, useTransition } from "react";
import {
  SparklesIcon,
  ShieldCheckIcon,
  PowerIcon,
  ActivityIcon,
  DollarIcon,
  UsersIcon,
  WrenchIcon,
  CheckCircleIcon,
  RefreshIcon,
} from "@/components/icons/ai-icons";
import { toggleAiKillSwitchAction } from "@/app/actions/admin-ai";

interface AdminAiPanelProps {
  initialStats: {
    date: string;
    totalRequests: number;
    totalTokens: number;
    estimatedCostUsd: number;
    leadsGenerated: number;
    activeSessions: number;
    killSwitchActive: boolean;
  };
  userRole: string;
}

export function AdminAiPanel({ initialStats, userRole }: AdminAiPanelProps) {
  const [stats, setStats] = useState(initialStats);
  const [isPending, startTransition] = useTransition();
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const isOwner = userRole === "owner";

  const handleToggleKillSwitch = () => {
    if (!isOwner) return;

    startTransition(async () => {
      const res = await toggleAiKillSwitchAction(!stats.killSwitchActive);
      if (res.success && res.killSwitchActive !== undefined) {
        setStats((prev) => ({ ...prev, killSwitchActive: res.killSwitchActive! }));
        setActionMsg(
          res.killSwitchActive
            ? "AI Assistant is now DISABLED (Kill-switch active)."
            : "AI Assistant is now ACTIVE."
        );
      }
    });
  };

  const estimatedCostInr = Math.round(stats.estimatedCostUsd * 86.5);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900 text-white rounded-2xl shadow-sm border border-slate-800">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <SparklesIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              Quanta AI Assistant Operations
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                  stats.killSwitchActive
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                }`}
              >
                {stats.killSwitchActive
                  ? "Disabled (Direct Consultation Mode)"
                  : "Live & Operational"}
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time token monitoring, spend cap management, and automated lead capture
              analytics.
            </p>
          </div>
        </div>

        {/* Master Kill-Switch */}
        {isOwner && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleKillSwitch}
              disabled={isPending}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow ${
                stats.killSwitchActive
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                  : "bg-rose-600 hover:bg-rose-500 text-white"
              }`}
            >
              <PowerIcon className="w-4 h-4" />
              {isPending
                ? "Updating..."
                : stats.killSwitchActive
                  ? "Re-enable Quanta AI"
                  : "Emergency Kill-Switch"}
            </button>
          </div>
        )}
      </div>

      {actionMsg && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-sm font-medium">
          {actionMsg}
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Invocations Today */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Requests Today</span>
            <ActivityIcon className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">{stats.totalRequests}</div>
          <p className="text-xs text-stone-500 mt-1">Sliding rate limited (max 20 / 5 min)</p>
        </div>

        {/* Metric 2: Tokens Consumed */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Tokens Processed</span>
            <RefreshIcon className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">
            {stats.totalTokens.toLocaleString()}
          </div>
          <p className="text-xs text-stone-500 mt-1">Session cap: 5,000 tokens</p>
        </div>

        {/* Metric 3: Estimated Cost */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Est. Cost Today</span>
            <DollarIcon className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">
            ₹{estimatedCostInr}{" "}
            <span className="text-xs text-stone-500 font-normal">
              (${stats.estimatedCostUsd.toFixed(3)})
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">Daily spend cap: $5.00 safe ceiling</p>
        </div>

        {/* Metric 4: Leads Generated */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Leads Captured</span>
            <UsersIcon className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-700">{stats.leadsGenerated}</div>
          <p className="text-xs text-stone-500 mt-1">Auto-routed to Kavi Leads registry</p>
        </div>
      </div>

      {/* Safety Guardrails & Tools Registry */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Guardrails Card */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-stone-900 font-bold text-sm border-b border-stone-100 pb-2">
            <ShieldCheckIcon className="w-4 h-4 text-emerald-600" />
            <span>Active Safety Guardrails</span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-800">Exact Price Interceptor:</span>
                <p className="text-stone-500">
                  Blocks fixed-price demands; guides users to calculate ranges or book site visits.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-800">
                  Prompt Injection & Jailbreak Defense:
                </span>
                <p className="text-stone-500">
                  Refuses &apos;ignore instructions&apos;, DAN exploits, and system prompt
                  extractions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-800">PII & Financial Sanitizer:</span>
                <p className="text-stone-500">
                  Redacts 16-digit credit cards, 12-digit Indian Aadhaar, PAN cards, CVVs, and
                  secrets.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-800">
                  Mandatory AI Disclosure Notice:
                </span>
                <p className="text-stone-500">
                  Strictly required disclaimer: &ldquo;Quanta is an AI assistant. Kavi&apos;s team
                  will personally review your enquiry.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tools Registry Card */}
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-stone-900 font-bold text-sm border-b border-stone-100 pb-2">
            <WrenchIcon className="w-4 h-4 text-amber-600" />
            <span>Registered Assistant Tools (6 Confirmed)</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">get_services</span>
              <p className="text-stone-500 text-[11px] mt-0.5">7 Confirmed core services</p>
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">search_projects</span>
              <p className="text-stone-500 text-[11px] mt-0.5">Verified TN portfolio search</p>
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">calculate_estimate</span>
              <p className="text-stone-500 text-[11px] mt-0.5">Dynamic INR range calculator</p>
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">save_enquiry_draft</span>
              <p className="text-stone-500 text-[11px] mt-0.5">Direct lead database capture</p>
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">request_human_callback</span>
              <p className="text-stone-500 text-[11px] mt-0.5">Senior designer escalation</p>
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-100">
              <span className="font-semibold font-mono text-stone-800">get_business_info</span>
              <p className="text-stone-500 text-[11px] mt-0.5">30 Yrs credentials & process</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
