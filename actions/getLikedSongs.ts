"use server";

import { Song } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

const getLikedSongs = async (): Promise<Song[]> => {
  const cookieStore = await cookies();
  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects the Next 14 sync cookies type
    cookies: () => cookieStore,
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const userId = session?.user?.id;
  if (!userId) {
    return [];
  }

  const { data, error } = await supabase
    .from("liked_songs")
    .select("*, songs(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getLikedSongs error:", error.message);
    return [];
  }

  if (!data) {
    return [];
  }

  return data
    .map((item) => item.songs as Song | null)
    .filter((song): song is Song => Boolean(song));
};

export default getLikedSongs;