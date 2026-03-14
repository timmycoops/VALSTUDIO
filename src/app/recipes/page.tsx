import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { RecipeList } from "./recipe-list";

export default async function RecipesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const recipes = await prisma.recipe.findMany({
    where: { userId: session.user.id },
    include: { ingredients: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Recipes</h1>
          <p className="text-sm text-gray-500 mt-1">
            {recipes.length} recipe{recipes.length !== 1 ? "s" : ""} saved
          </p>
        </div>
        <Link
          href="/recipes/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + Add Recipe
        </Link>
      </div>

      <RecipeList recipes={recipes} />
    </div>
  );
}
