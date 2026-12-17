import getPlaylistById from "@/actions/getPlaylistById";
import getPlaylistSongs from "@/actions/getPlaylistSongs";
import Header from "@/components/Header";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import Image from "next/image";
import { notFound } from "next/navigation";
import PlaylistContent from "./components/PlaylistContent";

export const revalidate = 0;
export const dynamic = "force-dynamic";

interface PlaylistPageProps {
  params: Promise<{ id: string }>;
}

const PlaylistPage = async ({ params }: PlaylistPageProps) => {
  const { id } = await params;
  const playlist = await getPlaylistById(id);

  if (!playlist) {
    notFound();
  }

  const songs = (await getPlaylistSongs(id)) || [];

  const cookieStore = await cookies();
  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects sync cookies type
    cookies: () => cookieStore,
  });

  // 1. Custom playlist cover if uploaded
  // 2. Otherwise first song's cover in the playlist
  // 3. Otherwise initial letter fallback
  const coverPath = playlist.image_path || songs[0]?.image_path || null;
  const coverUrl = coverPath
    ? supabase.storage.from("images").getPublicUrl(coverPath).data.publicUrl
    : null;

  return (
    <div className="bg-neutral-900 rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      <Header>
        <div className="mt-16">
          <div className="flex flex-col md:flex-row items-center gap-x-5">
            <div className="relative h-32 w-32 lg:h-44 lg:w-44 rounded-md overflow-hidden bg-gradient-to-br from-emerald-600 to-neutral-800 flex items-center justify-center shrink-0">
              {coverUrl ? (
                <Image
                  src={coverUrl}
                  alt={playlist.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-white">
                  {playlist.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-y-2 mt-4 md:mt-0 text-center md:text-left">
              <p className="hidden md:block font-semibold text-sm uppercase tracking-wider text-neutral-300">
                Playlist
              </p>
              <h1 className="text-white text-4xl sm:text-5xl lg:text-7xl font-bold">
                {playlist.name}
              </h1>
              <p className="text-neutral-400 text-sm">
                {songs.length} {songs.length === 1 ? "song" : "songs"}
              </p>
            </div>
          </div>
        </div>
      </Header>

      <PlaylistContent songs={songs} playlistId={playlist.id} />
    </div>
  );
};

export default PlaylistPage;