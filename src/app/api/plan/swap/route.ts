import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { swapMealPlanItem } from "@/lib/plan-generator";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { itemId, recipeId, toggleLock } = await req.json();

  if (toggleLock && itemId) {
    const item = await prisma.mealPlanItem.findUnique({
      where: { id: itemId },
      include: { mealPlan: true },
    });
    if (!item || item.mealPlan.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const updated = await prisma.mealPlanItem.update({
      where: { id: itemId },
      data: { isLocked: !item.isLocked },
      include: { recipe: { include: { ingredients: true } } },
    });
    return NextResponse.json(updated);
  }

  const updated = await swapMealPlanItem(itemId, recipeId, session.user.id);
  return NextResponse.json(updated);
}
