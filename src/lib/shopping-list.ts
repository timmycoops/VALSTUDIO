import { prisma } from "./db";

interface ShoppingItem {
  name: string;
  amounts: { amount: number | null; unit: string | null }[];
  category: string;
  checked: boolean;
}

export async function generateShoppingList(
  planId: string,
  userId: string
): Promise<ShoppingItem[]> {
  const plan = await prisma.mealPlan.findUnique({
    where: { id: planId },
    include: {
      items: { include: { recipe: { include: { ingredients: true } } } },
    },
  });

  if (!plan || plan.userId !== userId) throw new Error("Not found");

  // Aggregate ingredients by name (lowercase, trimmed)
  const ingredientMap = new Map<string, ShoppingItem>();

  for (const item of plan.items) {
    for (const ing of item.recipe.ingredients) {
      const key = ing.name.toLowerCase().trim();
      const existing = ingredientMap.get(key);

      if (existing) {
        // If same unit, try to combine amounts
        const lastAmount = existing.amounts[existing.amounts.length - 1];
        if (
          lastAmount &&
          lastAmount.unit === ing.unit &&
          lastAmount.amount !== null &&
          ing.amount !== null
        ) {
          lastAmount.amount += ing.amount;
        } else {
          existing.amounts.push({ amount: ing.amount, unit: ing.unit });
        }
      } else {
        ingredientMap.set(key, {
          name: ing.name,
          amounts: [{ amount: ing.amount, unit: ing.unit }],
          category: ing.category || "Other",
          checked: false,
        });
      }
    }
  }

  // Sort by category then name
  const items = Array.from(ingredientMap.values());
  items.sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.name.localeCompare(b.name);
  });

  return items;
}

export function formatAmount(
  amounts: { amount: number | null; unit: string | null }[]
): string {
  return amounts
    .map((a) => {
      if (a.amount === null) return a.unit || "";
      const rounded = Math.round(a.amount * 100) / 100;
      return a.unit ? `${rounded} ${a.unit}` : `${rounded}`;
    })
    .filter(Boolean)
    .join(" + ");
}
