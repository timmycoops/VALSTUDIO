"use client";

import { useState } from "react";

interface Preferences {
  servingSize: number;
  dietaryRestrictions: string[];
  cuisinePreferences: string[];
  notifyDay: string;
  notifyTime: string;
}

const DIETS = ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free", "Keto", "Paleo"];
const CUISINES = [
  "Italian", "Mexican", "Chinese", "Japanese", "Indian", "Thai",
  "Greek", "French", "Korean", "Vietnamese", "American", "British",
];

export function SettingsForm({ preferences }: { preferences: Preferences }) {
  const [servingSize, setServingSize] = useState(preferences.servingSize);
  const [diets, setDiets] = useState(preferences.dietaryRestrictions);
  const [cuisines, setCuisines] = useState(preferences.cuisinePreferences);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleDiet(diet: string) {
    setDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }

  function toggleCuisine(cuisine: string) {
    setCuisines((prev) =>
      prev.includes(cuisine)
        ? prev.filter((c) => c !== cuisine)
        : [...prev, cuisine]
    );
  }

  async function handleSave() {
    setSaving(true);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        servingSize,
        dietaryRestrictions: diets,
        cuisinePreferences: cuisines,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-lg space-y-8">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Default serving size
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setServingSize(Math.max(1, servingSize - 1))}
            className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center text-lg hover:bg-gray-50"
          >
            -
          </button>
          <span className="text-xl font-semibold w-8 text-center">
            {servingSize}
          </span>
          <button
            onClick={() => setServingSize(servingSize + 1)}
            className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center text-lg hover:bg-gray-50"
          >
            +
          </button>
          <span className="text-sm text-gray-500">people</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Dietary restrictions
        </label>
        <div className="flex flex-wrap gap-2">
          {DIETS.map((diet) => (
            <button
              key={diet}
              onClick={() => toggleDiet(diet.toLowerCase())}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
                diets.includes(diet.toLowerCase())
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {diet}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Favourite cuisines
        </label>
        <div className="flex flex-wrap gap-2">
          {CUISINES.map((cuisine) => (
            <button
              key={cuisine}
              onClick={() => toggleCuisine(cuisine.toLowerCase())}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
                cuisines.includes(cuisine.toLowerCase())
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cuisine}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : saved ? "Saved!" : "Save Preferences"}
      </button>
    </div>
  );
}
