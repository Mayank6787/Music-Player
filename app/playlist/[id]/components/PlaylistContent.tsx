"use client";

import LikeButton from "@/components/LikeButton";
import MediaItem from "@/components/MediaItem";
import useOnPlay from "@/hooks/useOnPlay";
import { Song } from "@/types";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { MdPlaylistRemove } from "react-icons/md";

interface PlaylistContentProps {
  songs?: Song[];
  playlistId: string;
}

const PlaylistContent: React.FC<PlaylistContentProps> = ({
  songs = [],
  playlistId,
}) => {
  const onPlay = useOnPlay(songs);
  const supabaseClient = useSupabaseClient();
  const router = useRouter();

  const handleRemoveFromPlaylist = async (
    e: React.MouseEvent<HTMLButtonElement>,
    songId: string
  ) => {
    e.stopPropagation();

    const { error } = await supabaseClient
      .from("playlist_songs")
      .delete()
      .eq("playlist_id", playlistId)
      .eq("song_id", songId);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Removed from playlist");
    router.refresh();
  };

  if (songs.length === 0) {
    return (
      <div className="flex flex-col gap-y-2 w-full px-6 text-neutral-400 text-sm">
        No songs in this playlist yet. Click the add-to-playlist icon on any
        song card to add one here.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-2 w-full p-6">
      {songs.map((song) => (
        <div
          key={song.id}
          className="flex items-center justify-between gap-x-4 w-full rounded-md hover:bg-neutral-800/40 pr-2 group"
        >
          <div className="flex-1">
            <MediaItem onClick={(id: string) => onPlay(id)} data={song} />
          </div>

          <button
            type="button"
            onClick={(e) => handleRemoveFromPlaylist(e, String(song.id))}
            title="Remove from playlist"
            aria-label={`Remove ${song.title} from playlist`}
            className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-white transition p-1.5 rounded-full hover:bg-neutral-700/60"
          >
            <MdPlaylistRemove size={20} />
          </button>

          <LikeButton songId={song.id} />
        </div>
      ))}
    </div>
  );
};

export default PlaylistContent;