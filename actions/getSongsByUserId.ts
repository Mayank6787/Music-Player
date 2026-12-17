"use server";

import { Song } from "@/types";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

const getSongsByUserId = async (): Promise<Song[]> => {
  const cookieStore = await cookies();
  const supabase = createServerComponentClient({
    // @ts-expect-error - Supabase auth-helpers expects the Next 14 sync cookies type
    cookies: () => cookieStore,
  });

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    console.error("getSongsByUserId session error:", sessionError.message);
    return [];
  }

  const userId = session?.user?.id;
  if (!userId) {
    return [];
  }

  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getSongsByUserId query error:", error.message);
    return [];
  }

  return (data as Song[]) || [];
};

export default getSongsByUserId;