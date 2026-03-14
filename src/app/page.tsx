import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function Home() {
  const session = await auth();

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Stop standing around at the shops
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-md">
          Plan your weekly dinners, discover trending recipes, and generate a
          shopping list you can actually use. Every Friday, get a suggested meal
          plan delivered to your inbox.
        </p>
        <div className="flex gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span className="text-2xl">&#x1F4D6;</span>
            <span>Save favourites</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">&#x1F50D;</span>
            <span>Discover new dishes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">&#x1F6D2;</span>
            <span>Shopping list</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Hey {session.user?.name?.split(" ")[0] || "there"}!
      </h1>
      <p className="text-gray-600 mb-8">What do you want to do today?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/recipes"
          className="border border-gray-200 bg-white rounded-xl p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-semibold text-gray-900 mb-1">My Recipes</h2>
          <p className="text-sm text-gray-500">
            View, add, and manage your favourite recipes
          </p>
        </Link>

        <Link
          href="/discover"
          className="border border-gray-200 bg-white rounded-xl p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-semibold text-gray-900 mb-1">Discover</h2>
          <p className="text-sm text-gray-500">
            Find trending recipes and add them to your collection
          </p>
        </Link>

        <Link
          href="/plan"
          className="border border-gray-200 bg-white rounded-xl p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-semibold text-gray-900 mb-1">Meal Plan</h2>
          <p className="text-sm text-gray-500">
            View this week&apos;s dinner plan or generate a new one
          </p>
        </Link>

        <Link
          href="/shopping-list"
          className="border border-gray-200 bg-white rounded-xl p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-semibold text-gray-900 mb-1">Shopping List</h2>
          <p className="text-sm text-gray-500">
            Your consolidated shopping list for the week
          </p>
        </Link>
      </div>
    </div>
  );
}
