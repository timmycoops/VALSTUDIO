import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { generateShoppingList } from "@/lib/shopping-list";
import { ShoppingListView } from "@/components/shopping-list-view";

export default async function ShoppingListPage({
  searchParams,
}: {
  searchParams: Promise<{ planId?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { planId } = await searchParams;

  // If no planId, try the most recent confirmed plan
  let resolvedPlanId = planId;
  if (!resolvedPlanId) {
    const latestPlan = await prisma.mealPlan.findFirst({
      where: { userId: session.user.id, status: "confirmed" },
      orderBy: { createdAt: "desc" },
    });
    resolvedPlanId = latestPlan?.id;
  }

  if (!resolvedPlanId) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping List</h1>
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-2">No confirmed meal plan</p>
          <p className="text-sm">
            Generate and confirm a meal plan first, then your shopping list will appear here
          </p>
        </div>
      </div>
    );
  }

  const items = await generateShoppingList(resolvedPlanId, session.user.id);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping List</h1>
      <ShoppingListView items={items} />
    </div>
  );
}
