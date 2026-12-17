import { Playlist } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export interface PlaylistWithCover extends Playlist {
  first_song_image_path?: string | null;
}

const getPlaylists = async (): Promise<PlaylistWithCover[]> => {
  const cookieStore = await cookies();

  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects sync cookies type
    cookies: () => cookieStore,
  });

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session?.user) {
    return [];
  }

  const { data, error } = await supabase
    .from("playlists")
    .select(
      `
      *,
      playlist_songs (
        created_at,
        songs (
          image_path
        )
      )
    `
    )
    .eq("user_id", sessionData.session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.log(error.message);
    return [];
  }

  return ((data as Array<
    Playlist & {
      playlist_songs?: Array<{
        created_at?: string;
        songs?: { image_path?: string | null } | Array<{ image_path?: string | null }> | null;
      }>;
    }
  >) || []).map((item) => {
    const sortedLinks = [...(item.playlist_songs || [])].sort((a, b) =>
      (b.created_at || "").localeCompare(a.created_at || "")
    );
    const firstSong = Array.isArray(sortedLinks[0]?.songs)
      ? sortedLinks[0]?.songs[0]
      : sortedLinks[0]?.songs;

    const { playlist_songs: _ignored, ...playlistFields } = item;

    return {
      ...playlistFields,
      first_song_image_path: firstSong?.image_path || null,
    };
  });
};

export default getPlaylists;