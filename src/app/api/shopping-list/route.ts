import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateShoppingList } from "@/lib/shopping-list";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const planId = searchParams.get("planId");

  if (!planId) {
    return NextResponse.json(
      { error: "planId is required" },
      { status: 400 }
    );
  }

  const list = await generateShoppingList(planId, session.user.id);
  return NextResponse.json(list);
}
