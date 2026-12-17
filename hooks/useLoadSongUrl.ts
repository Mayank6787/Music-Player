import { Song } from "@/types";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

const useLoadSongUrl = (song?: Song) => {
  const supabaseClient = useSupabaseClient();

  if (!song || !song.song_path) {
    return "";
  }

  if (song.song_path.startsWith("http://") || song.song_path.startsWith("https://")) {
    return song.song_path;
  }

  const { data: songData } = supabaseClient.storage
    .from("songs")
    .getPublicUrl(song.song_path);

  return songData?.publicUrl || "";
};

export default useLoadSongUrl;