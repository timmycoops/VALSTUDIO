import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { RecipeForm } from "@/components/recipe-form";

export default async function NewRecipePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Recipe</h1>
      <RecipeForm />
    </div>
  );
}
