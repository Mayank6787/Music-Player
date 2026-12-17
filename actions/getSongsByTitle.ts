"use server";

import { Song } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import getSongs from "./getSongs";

const getSongsByTitle = async (title: string): Promise<Song[]> => {
  if (!title || !title.trim()) {
    return getSongs();
  }

  const cookieStore = await cookies();
  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects the Next 14 sync cookies type
    cookies: () => cookieStore,
  });

  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .ilike("title", `%${title.trim()}%`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getSongsByTitle error:", error.message);
    return [];
  }

  return (data as Song[]) || [];
};

export default getSongsByTitle;