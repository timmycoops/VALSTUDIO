"use client";

import { useState } from "react";
import { RecipeCard } from "./recipe-card";
import { useRouter } from "next/navigation";

interface SearchResult {
  id: number;
  title: string;
  image: string;
}

export function DiscoverSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState<number | null>(null);

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (cuisine) params.set("cuisine", cuisine);
    const res = await fetch(`/api/discover?${params}`);
    const data = await res.json();
    setResults(data.results || []);
    setLoading(false);
  }

  async function importRecipe(externalId: number) {
    setImporting(externalId);
    // Get full details
    const detailRes = await fetch(`/api/discover?id=${externalId}`);
    const details = await detailRes.json();

    // Save to user's recipes
    await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
    });

    setImporting(null);
    router.refresh();
    alert("Recipe added to your collection!");
  }

  const cuisines = [
    "", "African", "American", "British", "Chinese", "French",
    "Greek", "Indian", "Italian", "Japanese", "Korean",
    "Mexican", "Spanish", "Thai", "Vietnamese",
  ];

  return (
    <div>
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes... (e.g., pasta, chicken stir fry)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
        >
          <option value="">All cuisines</option>
          {cuisines.filter(Boolean).map((c) => (
            <option key={c} value={c.toLowerCase()}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {!loading && results.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">Search for recipes or browse trending dishes</p>
          <button
            onClick={() => handleSearch()}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            Show trending recipes
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result) => (
          <RecipeCard
            key={result.id}
            id={String(result.id)}
            title={result.title}
            imageUrl={result.image}
            isExternal
            onImport={() => importRecipe(result.id)}
          />
        ))}
      </div>

      {importing && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <p className="text-sm text-gray-700">Importing recipe...</p>
          </div>
        </div>
      )}
    </div>
  );
}
