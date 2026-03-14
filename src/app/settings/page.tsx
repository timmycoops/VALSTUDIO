import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  let preferences = await prisma.userPreferences.findUnique({
    where: { userId: session.user.id },
  });

  if (!preferences) {
    preferences = await prisma.userPreferences.create({
      data: { userId: session.user.id },
    });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <SettingsForm
        preferences={{
          servingSize: preferences.servingSize,
          dietaryRestrictions: preferences.dietaryRestrictions,
          cuisinePreferences: preferences.cuisinePreferences,
          notifyDay: preferences.notifyDay,
          notifyTime: preferences.notifyTime,
        }}
      />
    </div>
  );
}
