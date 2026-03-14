import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { MealPlanGrid } from "@/components/meal-plan-grid";
import { GeneratePlanButton } from "./generate-button";

export default async function PlanPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const plan = await prisma.mealPlan.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: { recipe: { include: { ingredients: true } } },
      },
    },
  });

  const weekLabel = plan
    ? plan.weekStart.toLocaleDateString("en-AU", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meal Plan</h1>
          {weekLabel && (
            <p className="text-sm text-gray-500 mt-1">
              Week starting {weekLabel}
              {plan?.status === "confirmed" && (
                <span className="ml-2 text-green-600 font-medium">Confirmed</span>
              )}
            </p>
          )}
        </div>
        <GeneratePlanButton />
      </div>

      {plan && plan.items.length > 0 ? (
        <MealPlanGrid
          planId={plan.id}
          items={plan.items.map((item) => ({
            id: item.id,
            day: item.day,
            isLocked: item.isLocked,
            recipe: {
              id: item.recipe.id,
              title: item.recipe.title,
              cookTime: item.recipe.cookTime,
              imageUrl: item.recipe.imageUrl,
              cuisineType: item.recipe.cuisineType,
              externalId: item.recipe.externalId,
            },
          }))}
          status={plan.status}
        />
      ) : (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-4">No meal plan yet</p>
          <p className="text-sm mb-6">
            Add some recipes first, then generate your weekly dinner plan
          </p>
        </div>
      )}
    </div>
  );
}
