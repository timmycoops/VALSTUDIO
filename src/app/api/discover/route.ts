import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  searchRecipes,
  getRecipeDetails,
  getTrendingRecipes,
  mapSpoonacularToRecipe,
} from "@/lib/spoonacular";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");
  const cuisine = searchParams.get("cuisine") || undefined;
  const diet = searchParams.get("diet") || undefined;
  const id = searchParams.get("id"); // Get specific recipe details

  try {
    if (id) {
      const details = await getRecipeDetails(Number(id));
      return NextResponse.json(mapSpoonacularToRecipe(details));
    }

    if (query) {
      const results = await searchRecipes(query, cuisine, diet);
      return NextResponse.json(results);
    }

    // No query = trending recipes
    const trending = await getTrendingRecipes(12);
    return NextResponse.json({
      results: trending.map((r) => ({
        id: r.id,
        title: r.title,
        image: r.image,
      })),
      totalResults: trending.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "API error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
