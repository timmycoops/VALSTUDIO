import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateMealPlan } from "@/lib/plan-generator";
import { sendWeeklyPlanEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  // Verify cron secret (Vercel sends this header)
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    include: { preferences: true },
  });

  const results = [];
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://localhost:3000";

  for (const user of users) {
    try {
      const plan = await generateMealPlan(user.id);

      if (user.email) {
        const meals = plan.items.map((item) => ({
          day: item.day,
          recipe: item.recipe.title,
        }));

        await sendWeeklyPlanEmail({
          to: user.email,
          userName: user.name || "",
          weekStart: plan.weekStart,
          meals,
          planUrl: `${appUrl}/plan`,
        });
      }

      results.push({ userId: user.id, status: "ok", planId: plan.id });
    } catch (error) {
      results.push({
        userId: user.id,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown",
      });
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
