import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DiscoverSearch } from "@/components/discover-search";

export default async function DiscoverPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Discover Recipes</h1>
      <p className="text-sm text-gray-500 mb-6">
        Search for trending recipes and add them to your collection with one click
      </p>
      <DiscoverSearch />
    </div>
  );
}
