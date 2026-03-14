import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { servingSize, dietaryRestrictions, cuisinePreferences } = body;

  const preferences = await prisma.userPreferences.upsert({
    where: { userId: session.user.id },
    update: {
      ...(servingSize !== undefined && { servingSize }),
      ...(dietaryRestrictions !== undefined && { dietaryRestrictions }),
      ...(cuisinePreferences !== undefined && { cuisinePreferences }),
    },
    create: {
      userId: session.user.id,
      servingSize: servingSize || 2,
      dietaryRestrictions: dietaryRestrictions || [],
      cuisinePreferences: cuisinePreferences || [],
    },
  });

  return NextResponse.json(preferences);
}
