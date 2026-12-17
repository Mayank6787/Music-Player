import { Playlist } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

const getPlaylistById = async (id: string): Promise<Playlist | null> => {
  const cookieStore = await cookies();

  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects sync cookies type
    cookies: () => cookieStore,
  });

  const { data, error } = await supabase
    .from("playlists")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.log(error.message);
    return null;
  }

  return data as Playlist;
};

export default getPlaylistById;