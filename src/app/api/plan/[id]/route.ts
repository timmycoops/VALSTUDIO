import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { regenerateUnlocked } from "@/lib/plan-generator";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, regenerate } = body;

  if (regenerate) {
    const plan = await regenerateUnlocked(id, session.user.id);
    return NextResponse.json(plan);
  }

  const plan = await prisma.mealPlan.findUnique({ where: { id } });
  if (!plan || plan.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await prisma.mealPlan.update({
    where: { id },
    data: { status },
    include: {
      items: { include: { recipe: { include: { ingredients: true } } } },
    },
  });

  return NextResponse.json(updated);
}
