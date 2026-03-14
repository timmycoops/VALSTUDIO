import { Resend } from "resend";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

interface MealPlanEmail {
  to: string;
  userName: string;
  weekStart: Date;
  meals: { day: string; recipe: string }[];
  planUrl: string;
}

export async function sendWeeklyPlanEmail({
  to,
  userName,
  weekStart,
  meals,
  planUrl,
}: MealPlanEmail) {
  const weekLabel = weekStart.toLocaleDateString("en-AU", {
    month: "long",
    day: "numeric",
  });

  const mealList = meals
    .map(
      (m) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600;text-transform:capitalize">${m.day}</td><td style="padding:8px 12px;border-bottom:1px solid #eee">${m.recipe}</td></tr>`
    )
    .join("");

  await getResend().emails.send({
    from: "Weekly Recipe Planner <noreply@recipes.dev>",
    to,
    subject: `Your meal plan for the week of ${weekLabel}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2>Hey ${userName || "there"}! Here's your dinner plan</h2>
        <p>Week of ${weekLabel}</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0">
          ${mealList}
        </table>
        <a href="${planUrl}" style="display:inline-block;background:#2563eb;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0">
          Review & Customise
        </a>
        <p style="color:#666;font-size:14px;margin-top:24px">
          Lock the ones you love, swap the rest, then generate your shopping list.
        </p>
      </div>
    `,
  });
}
