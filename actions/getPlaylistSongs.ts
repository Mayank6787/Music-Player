import { Song } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

const getPlaylistSongs = async (playlistId: string): Promise<Song[]> => {
  const cookieStore = await cookies();

  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects sync cookies type
    cookies: () => cookieStore,
  });

  const { data, error } = await supabase
    .from("playlist_songs")
    .select("song_id, songs(*)")
    .eq("playlist_id", playlistId)
    .order("created_at", { ascending: false });

  if (error) {
    console.log("getPlaylistSongs error:", error.message);
    return [];
  }

  if (!data) {
    return [];
  }

  return data
    .map((item: { songs?: Song | Song[] | null }) => {
      if (!item.songs) return null;
      return Array.isArray(item.songs) ? item.songs[0] : item.songs;
    })
    .filter((song): song is Song => Boolean(song));
};

export default getPlaylistSongs;