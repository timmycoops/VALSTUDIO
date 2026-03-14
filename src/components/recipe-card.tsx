"use client";

import Link from "next/link";

interface RecipeCardProps {
  id: string;
  title: string;
  description?: string | null;
  cuisineType?: string | null;
  cookTime?: number | null;
  imageUrl?: string | null;
  isFavourite?: boolean;
  tags?: string[];
  onToggleFavourite?: (id: string, current: boolean) => void;
  onImport?: () => void;
  isExternal?: boolean;
}

export function RecipeCard({
  id,
  title,
  description,
  cuisineType,
  cookTime,
  imageUrl,
  isFavourite,
  tags,
  onToggleFavourite,
  onImport,
  isExternal,
}: RecipeCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
      {imageUrl && (
        <div className="aspect-video bg-gray-100 relative">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          {isExternal ? (
            <h3 className="font-semibold text-gray-900 line-clamp-2">
              {title}
            </h3>
          ) : (
            <Link href={`/recipes/${id}`}>
              <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-blue-600">
                {title}
              </h3>
            </Link>
          )}
          {onToggleFavourite && (
            <button
              onClick={() => onToggleFavourite(id, !!isFavourite)}
              className="text-xl shrink-0"
              title={isFavourite ? "Remove from favourites" : "Add to favourites"}
            >
              {isFavourite ? "\u2764\uFE0F" : "\u{1F5A4}"}
            </button>
          )}
        </div>
        {description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {cuisineType && (
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
              {cuisineType}
            </span>
          )}
          {cookTime && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
              {cookTime} min
            </span>
          )}
          {tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
        {onImport && (
          <button
            onClick={onImport}
            className="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            + Add to My Recipes
          </button>
        )}
      </div>
    </div>
  );
}
