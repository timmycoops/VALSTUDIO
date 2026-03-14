import { prisma } from "./db";
import { getTrendingRecipes, mapSpoonacularToRecipe } from "./spoonacular";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function getNextMonday(): Date {
  const now = new Date();
  const day = now.getDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + daysUntilMonday);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function generateMealPlan(userId: string) {
  const weekStart = getNextMonday();

  // Get user's favourite recipes
  const favourites = await prisma.recipe.findMany({
    where: { userId, isFavourite: true },
    include: { ingredients: true },
  });

  // Get recent meal plans to avoid repeats
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const recentPlans = await prisma.mealPlan.findMany({
    where: { userId, weekStart: { gte: twoWeeksAgo } },
    include: { items: true },
  });
  const recentRecipeIds = new Set(
    recentPlans.flatMap((p) => p.items.map((i) => i.recipeId))
  );

  // Filter out recently used recipes
  const available = favourites.filter((r) => !recentRecipeIds.has(r.id));

  // Calculate split: 5 from favourites, 2 trending (or adjust if not enough favourites)
  const favCount = Math.min(available.length, 5);
  const trendingCount = 7 - favCount;

  const selectedFavs = shuffle(available).slice(0, favCount);

  // Get trending recipes and save them
  let trendingRecipes: typeof selectedFavs = [];
  if (trendingCount > 0) {
    try {
      const trending = await getTrendingRecipes(trendingCount);
      for (const t of trending) {
        const mapped = mapSpoonacularToRecipe(t);
        const existing = await prisma.recipe.findFirst({
          where: { userId, externalId: mapped.externalId },
        });
        if (existing) {
          trendingRecipes.push(existing as typeof selectedFavs[0]);
        } else {
          const created = await prisma.recipe.create({
            data: {
              ...mapped,
              userId,
              isFavourite: false,
              ingredients: { create: mapped.ingredients },
            },
            include: { ingredients: true },
          });
          trendingRecipes.push(created);
        }
      }
    } catch {
      // If Spoonacular fails, fill with more favourites
      trendingRecipes = shuffle(favourites).slice(favCount, 7);
    }
  }

  const allRecipes = shuffle([...selectedFavs, ...trendingRecipes]).slice(0, 7);

  // Create the meal plan
  const plan = await prisma.mealPlan.create({
    data: {
      userId,
      weekStart,
      status: "suggested",
      items: {
        create: DAYS.slice(0, allRecipes.length).map((day, i) => ({
          day,
          mealType: "dinner",
          recipeId: allRecipes[i].id,
        })),
      },
    },
    include: {
      items: { include: { recipe: { include: { ingredients: true } } } },
    },
  });

  return plan;
}

export async function swapMealPlanItem(
  itemId: string,
  newRecipeId: string,
  userId: string
) {
  const item = await prisma.mealPlanItem.findUnique({
    where: { id: itemId },
    include: { mealPlan: true },
  });
  if (!item || item.mealPlan.userId !== userId) {
    throw new Error("Not found");
  }
  return prisma.mealPlanItem.update({
    where: { id: itemId },
    data: { recipeId: newRecipeId },
    include: { recipe: { include: { ingredients: true } } },
  });
}

export async function regenerateUnlocked(planId: string, userId: string) {
  const plan = await prisma.mealPlan.findUnique({
    where: { id: planId },
    include: { items: true },
  });
  if (!plan || plan.userId !== userId) throw new Error("Not found");

  const unlockedItems = plan.items.filter((i) => !i.isLocked);
  const lockedRecipeIds = new Set(
    plan.items.filter((i) => i.isLocked).map((i) => i.recipeId)
  );

  const favourites = await prisma.recipe.findMany({
    where: {
      userId,
      isFavourite: true,
      id: { notIn: [...lockedRecipeIds] },
    },
  });

  const shuffled = shuffle(favourites);

  for (let i = 0; i < unlockedItems.length; i++) {
    if (shuffled[i]) {
      await prisma.mealPlanItem.update({
        where: { id: unlockedItems[i].id },
        data: { recipeId: shuffled[i].id },
      });
    }
  }

  return prisma.mealPlan.findUnique({
    where: { id: planId },
    include: {
      items: { include: { recipe: { include: { ingredients: true } } } },
    },
  });
}
