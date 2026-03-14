"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function GeneratePlanButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    await fetch("/api/plan", { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={generate}
      disabled={loading}
      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? "Generating..." : "Generate New Plan"}
    </button>
  );
}
