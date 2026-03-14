"use client";

import { useState } from "react";

interface ShoppingItem {
  name: string;
  amounts: { amount: number | null; unit: string | null }[];
  category: string;
  checked: boolean;
}

function formatAmount(amounts: { amount: number | null; unit: string | null }[]): string {
  return amounts
    .map((a) => {
      if (a.amount === null) return a.unit || "";
      const rounded = Math.round(a.amount * 100) / 100;
      return a.unit ? `${rounded} ${a.unit}` : `${rounded}`;
    })
    .filter(Boolean)
    .join(" + ");
}

export function ShoppingListView({ items: initialItems }: { items: ShoppingItem[] }) {
  const [items, setItems] = useState(initialItems);

  function toggleItem(index: number) {
    const updated = [...items];
    updated[index] = { ...updated[index], checked: !updated[index].checked };
    setItems(updated);
  }

  // Group by category
  const grouped = items.reduce<Record<string, (ShoppingItem & { index: number })[]>>(
    (acc, item, index) => {
      const cat = item.category || "Other";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push({ ...item, index });
      return acc;
    },
    {}
  );

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-4 text-sm text-gray-500">
        {checkedCount} of {items.length} items checked
      </div>

      {Object.entries(grouped).map(([category, categoryItems]) => (
        <div key={category} className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            {category}
          </h3>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {categoryItems.map((item) => (
              <button
                key={item.index}
                onClick={() => toggleItem(item.index)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50"
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                    item.checked
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-300"
                  }`}
                >
                  {item.checked && (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div className={`flex-1 ${item.checked ? "line-through text-gray-400" : "text-gray-900"}`}>
                  <span className="font-medium">{item.name}</span>
                  {formatAmount(item.amounts) && (
                    <span className="text-gray-500 ml-2 text-sm">
                      {formatAmount(item.amounts)}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
