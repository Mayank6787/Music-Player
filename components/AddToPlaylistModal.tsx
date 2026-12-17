"use client";

import useAddToPlaylistModal from "@/hooks/useAddToPlaylistModal";
import usePlaylistModal from "@/hooks/usePlaylistModal";
import { useUser } from "@/hooks/useUser";
import { Playlist } from "@/types";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { TbPlaylist } from "react-icons/tb";
import Button from "./Button";
import Modal from "./Modal";

const AddToPlaylistModal = () => {
  const addToPlaylistModal = useAddToPlaylistModal();
  const playlistModal = usePlaylistModal();
  const { user } = useUser();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const isExternalSong = String(addToPlaylistModal.songId || "").startsWith(
    "api-"
  );

  useEffect(() => {
    if (!addToPlaylistModal.isOpen || !user || isExternalSong) return;

    let active = true;
    setIsLoading(true);

    supabaseClient
      .from("playlists")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          toast.error(error.message);
        } else {
          setPlaylists((data as Playlist[]) || []);
        }
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [addToPlaylistModal.isOpen, user, supabaseClient, isExternalSong]);

  const handleSelectPlaylist = async (playlistId: string) => {
    if (!user || !addToPlaylistModal.songId) return;

    if (isExternalSong) {
      toast.error(
        "Latest Songs previews can't be saved to playlists yet—only uploaded tracks can."
      );
      return;
    }

    const { error } = await supabaseClient.from("playlist_songs").insert({
      playlist_id: playlistId,
      song_id: addToPlaylistModal.songId,
    });

    if (error) {
      if (error.code === "23505") {
        toast("Already in this playlist");
      } else {
        toast.error(error.message);
      }
      return;
    }

    toast.success("Added to playlist!");
    addToPlaylistModal.onClose();
    router.refresh();
  };

  const onChange = (open: boolean) => {
    if (!open) {
      addToPlaylistModal.onClose();
    }
  };

  return (
    <Modal
      title="Add to playlist"
      description="Choose a folder for this song"
      isOpen={addToPlaylistModal.isOpen}
      onChange={onChange}
    >
      {isExternalSong ? (
        <div className="flex flex-col gap-y-3">
          <p className="text-sm text-neutral-300">
            Latest Songs previews can&apos;t be saved to playlists yet—only
            uploaded tracks in your library can be added.
          </p>
          <Button type="button" onClick={() => addToPlaylistModal.onClose()}>
            Got it
          </Button>
        </div>
      ) : isLoading ? (
        <p className="text-sm text-neutral-400">Loading playlists...</p>
      ) : playlists.length === 0 ? (
        <div className="flex flex-col gap-y-3">
          <p className="text-sm text-neutral-400">
            You don&apos;t have any playlists yet.
          </p>
          <Button
            type="button"
            onClick={() => {
              addToPlaylistModal.onClose();
              playlistModal.onOpen();
            }}
          >
            Create a playlist
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-y-2 max-h-64 overflow-y-auto">
          {playlists.map((playlist) => (
            <button
              key={playlist.id}
              type="button"
              onClick={() => handleSelectPlaylist(playlist.id)}
              className="flex items-center gap-x-3 w-full px-3 py-2.5 rounded-md bg-neutral-800/60 hover:bg-neutral-700/70 text-left text-white transition"
            >
              <TbPlaylist size={20} className="text-neutral-300 shrink-0" />
              <span className="text-sm font-medium truncate">
                {playlist.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
};

export default AddToPlaylistModal;