import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import { RecipeForm } from "@/components/recipe-form";
import { DeleteRecipeButton } from "./delete-button";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: { ingredients: true },
  });

  if (!recipe || recipe.userId !== session.user.id) notFound();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Recipe</h1>
        <DeleteRecipeButton id={recipe.id} />
      </div>
      <RecipeForm
        initialData={{
          id: recipe.id,
          title: recipe.title,
          description: recipe.description || "",
          instructions: recipe.instructions,
          cuisineType: recipe.cuisineType || "",
          tags: recipe.tags,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          servings: recipe.servings,
          imageUrl: recipe.imageUrl || "",
          ingredients: recipe.ingredients.map((ing) => ({
            name: ing.name,
            amount: ing.amount?.toString() || "",
            unit: ing.unit || "",
            category: ing.category || "Produce",
          })),
        }}
      />
    </div>
  );
}
