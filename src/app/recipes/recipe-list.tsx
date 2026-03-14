"use client";

import { useState } from "react";
import { RecipeCard } from "@/components/recipe-card";
import { useRouter } from "next/navigation";

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  cuisineType: string | null;
  cookTime: number | null;
  imageUrl: string | null;
  isFavourite: boolean;
  tags: string[];
}

export function RecipeList({ recipes }: { recipes: Recipe[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filterFavs, setFilterFavs] = useState(false);

  const filtered = recipes.filter((r) => {
    const matchesSearch =
      !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesFav = !filterFavs || r.isFavourite;
    return matchesSearch && matchesFav;
  });

  async function toggleFavourite(id: string, current: boolean) {
    await fetch(`/api/recipes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavourite: !current }),
    });
    router.refresh();
  }

  return (
    <div>
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recipes..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm"
        />
        <button
          onClick={() => setFilterFavs(!filterFavs)}
          className={`px-4 py-2 rounded-lg text-sm font-medium border ${
            filterFavs
              ? "bg-red-50 border-red-200 text-red-700"
              : "border-gray-300 text-gray-600"
          }`}
        >
          {filterFavs ? "\u2764\uFE0F Favourites" : "\u2764\uFE0F"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No recipes found. Add some recipes or discover new ones!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              {...recipe}
              onToggleFavourite={toggleFavourite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
