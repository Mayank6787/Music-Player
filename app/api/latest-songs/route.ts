import { Song } from "@/types";
import { NextResponse } from "next/server";

interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  previewUrl?: string;
  artworkUrl100?: string;
}

export async function GET() {
  try {
    const res = await fetch(
      "https://itunes.apple.com/search?term=hits+2026&entity=song&limit=8",
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch external songs" },
        { status: 502 }
      );
    }

    const json = await res.json();
    const tracks: ItunesTrack[] = json.results || [];

    const songs: Song[] = tracks
      .filter((t) => Boolean(t.previewUrl))
      .map((t) => ({
        id: `api-${t.trackId}`,
        user_id: "api-catalog",
        title: t.trackName,
        author: t.artistName,
        song_path: t.previewUrl!,
        image_path: (t.artworkUrl100 || "").replace("100x100bb", "600x600bb"),
      }));

    return NextResponse.json({ songs });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}