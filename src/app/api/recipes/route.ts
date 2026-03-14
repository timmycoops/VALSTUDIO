import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  const tag = searchParams.get("tag") || "";
  const favouritesOnly = searchParams.get("favourites") === "true";

  const where: Record<string, unknown> = { userId: session.user.id };
  if (query) {
    where.title = { contains: query, mode: "insensitive" };
  }
  if (tag) {
    where.tags = { has: tag };
  }
  if (favouritesOnly) {
    where.isFavourite = true;
  }

  const recipes = await prisma.recipe.findMany({
    where,
    include: { ingredients: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(recipes);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, instructions, cuisineType, tags, prepTime, cookTime, servings, imageUrl, sourceUrl, externalId, ingredients } = body;

  const recipe = await prisma.recipe.create({
    data: {
      userId: session.user.id,
      title,
      description,
      instructions,
      cuisineType,
      tags: tags || [],
      prepTime,
      cookTime,
      servings: servings || 2,
      imageUrl,
      sourceUrl,
      externalId,
      isFavourite: true,
      ingredients: {
        create: (ingredients || []).map((ing: { name: string; amount?: number; unit?: string; category?: string }) => ({
          name: ing.name,
          amount: ing.amount || null,
          unit: ing.unit || null,
          category: ing.category || null,
        })),
      },
    },
    include: { ingredients: true },
  });

  return NextResponse.json(recipe, { status: 201 });
}
