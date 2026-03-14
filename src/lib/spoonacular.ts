const BASE_URL = "https://api.spoonacular.com";
const API_KEY = process.env.SPOONACULAR_API_KEY;

interface SpoonacularRecipe {
  id: number;
  title: string;
  image: string;
  sourceUrl: string;
  readyInMinutes: number;
  servings: number;
  summary: string;
  cuisines: string[];
  dishTypes: string[];
  instructions: string;
  extendedIngredients: {
    name: string;
    amount: number;
    unit: string;
    aisle: string;
  }[];
}

interface SearchResult {
  results: {
    id: number;
    title: string;
    image: string;
    imageType: string;
  }[];
  totalResults: number;
}

export async function searchRecipes(
  query: string,
  cuisine?: string,
  diet?: string,
  number = 12
): Promise<SearchResult> {
  const params = new URLSearchParams({
    apiKey: API_KEY!,
    query,
    number: String(number),
    addRecipeInformation: "true",
  });
  if (cuisine) params.set("cuisine", cuisine);
  if (diet) params.set("diet", diet);

  const res = await fetch(`${BASE_URL}/recipes/complexSearch?${params}`);
  if (!res.ok) throw new Error(`Spoonacular API error: ${res.status}`);
  return res.json();
}

export async function getRecipeDetails(
  id: number
): Promise<SpoonacularRecipe> {
  const params = new URLSearchParams({ apiKey: API_KEY! });
  const res = await fetch(
    `${BASE_URL}/recipes/${id}/information?${params}`
  );
  if (!res.ok) throw new Error(`Spoonacular API error: ${res.status}`);
  return res.json();
}

export async function getTrendingRecipes(
  number = 6
): Promise<SpoonacularRecipe[]> {
  const params = new URLSearchParams({
    apiKey: API_KEY!,
    number: String(number),
  });
  const res = await fetch(`${BASE_URL}/recipes/random?${params}`);
  if (!res.ok) throw new Error(`Spoonacular API error: ${res.status}`);
  const data = await res.json();
  return data.recipes;
}

export function mapSpoonacularToRecipe(recipe: SpoonacularRecipe) {
  return {
    title: recipe.title,
    description: recipe.summary?.replace(/<[^>]*>/g, "").slice(0, 300) || "",
    instructions: recipe.instructions || "See source URL for instructions.",
    cuisineType: recipe.cuisines?.[0] || null,
    tags: recipe.dishTypes || [],
    prepTime: null,
    cookTime: recipe.readyInMinutes || null,
    servings: recipe.servings || 2,
    imageUrl: recipe.image || null,
    sourceUrl: recipe.sourceUrl || null,
    externalId: String(recipe.id),
    ingredients: (recipe.extendedIngredients || []).map((ing) => ({
      name: ing.name,
      amount: ing.amount || null,
      unit: ing.unit || null,
      category: ing.aisle || null,
    })),
  };
}
