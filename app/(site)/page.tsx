import getSongs from "@/actions/getSongs";
import Header from "@/components/Header";
import ListItem from "@/components/ListItem";
import { Song } from "@/types";
import { headers } from "next/headers";
import PageContent from "./components/PageContent";

export const revalidate = 0;

async function getLatestSongs(): Promise<Song[]> {
  try {
    const hdrs = await headers();
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    const proto = hdrs.get("x-forwarded-proto") || "http";

    if (!host) return [];

    const res = await fetch(`${proto}://${host}/api/latest-songs`, {
      cache: "no-store",
    });

    if (!res.ok) return [];

    const data = await res.json();
    return Array.isArray(data.songs) ? data.songs : [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const songs = await getSongs();
  const latestSongs = await getLatestSongs();

  return (
   <div className="bg-neutral-900 rounded-lg h-full w-full overflow-hidden overflow-y-auto pb-24">
      <Header>
        <div className="mb-2">
          <h1 className="text-white text-3xl font-semibold">Welcome Back</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 mt-4">
            <ListItem
              image="/images/liked.png"
              name="Liked Songs"
              href="/liked"
            />
          </div>
        </div>
      </Header>

      <div className="mt-2 mb-7 px-6 flex flex-col gap-y-8">
        <div>
          <div className="flex justify-between items-center">
            <h1 className="text-white text-2xl font-semibold">Newest Songs</h1>
          </div>
          <PageContent songs={songs} />
        </div>

        <div>
          <div className="flex justify-between items-center">
            <h2 className="text-white text-2xl font-semibold">Latest Songs</h2>
          </div>
          <PageContent
            songs={latestSongs}
            emptyMessage="No latest songs available right now."
          />
        </div>
      </div>
    </div>
  );
}