"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface MealPlanItem {
  id: string;
  day: string;
  isLocked: boolean;
  recipe: {
    id: string;
    title: string;
    cookTime?: number | null;
    imageUrl?: string | null;
    cuisineType?: string | null;
    externalId?: string | null;
  };
}

interface MealPlanGridProps {
  planId: string;
  items: MealPlanItem[];
  status: string;
}

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

export function MealPlanGrid({ planId, items, status }: MealPlanGridProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const sorted = [...items].sort(
    (a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day)
  );

  async function toggleLock(itemId: string) {
    setLoading(itemId);
    await fetch("/api/plan/swap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, toggleLock: true }),
    });
    router.refresh();
    setLoading(null);
  }

  async function regenerate() {
    setLoading("regenerate");
    await fetch(`/api/plan/${planId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerate: true }),
    });
    router.refresh();
    setLoading(null);
  }

  async function confirmPlan() {
    setLoading("confirm");
    await fetch(`/api/plan/${planId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "confirmed" }),
    });
    router.refresh();
    setLoading(null);
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {sorted.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl border p-3 ${
              item.isLocked
                ? "border-blue-300 bg-blue-50"
                : "border-gray-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                {DAY_LABELS[item.day] || item.day}
              </span>
              <button
                onClick={() => toggleLock(item.id)}
                disabled={loading === item.id}
                className="text-sm"
                title={item.isLocked ? "Unlock" : "Lock this choice"}
              >
                {item.isLocked ? "\u{1F512}" : "\u{1F513}"}
              </button>
            </div>
            {item.recipe.imageUrl && (
              <div className="aspect-video rounded-lg overflow-hidden mb-2">
                <img
                  src={item.recipe.imageUrl}
                  alt={item.recipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
              {item.recipe.title}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              {item.recipe.cuisineType && (
                <span className="text-xs text-gray-500">
                  {item.recipe.cuisineType}
                </span>
              )}
              {item.recipe.cookTime && (
                <span className="text-xs text-gray-400">
                  {item.recipe.cookTime}m
                </span>
              )}
              {item.recipe.externalId && (
                <span className="text-xs text-green-600">New!</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-6">
        {status !== "confirmed" && (
          <>
            <button
              onClick={regenerate}
              disabled={loading === "regenerate"}
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              {loading === "regenerate" ? "Regenerating..." : "Shuffle Unlocked"}
            </button>
            <button
              onClick={confirmPlan}
              disabled={loading === "confirm"}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading === "confirm" ? "Confirming..." : "Confirm Plan"}
            </button>
          </>
        )}
        {status === "confirmed" && (
          <a
            href={`/shopping-list?planId=${planId}`}
            className="bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
          >
            View Shopping List
          </a>
        )}
      </div>
    </div>
  );
}
