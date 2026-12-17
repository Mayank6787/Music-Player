"use client";

import useAuthModal from "@/hooks/useAuthModal";
import useOnPlay from "@/hooks/useOnPlay";
import usePlayer from "@/hooks/usePlayer";
import usePlaylistModal from "@/hooks/usePlaylistModal";
import useUploadModal from "@/hooks/useUploadModal";
import { useUser } from "@/hooks/useUser";
import { Playlist, Song } from "@/types";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AiOutlinePlus } from "react-icons/ai";
import { MdCreateNewFolder, MdDeleteOutline } from "react-icons/md";
import { TbPlaylist } from "react-icons/tb";
import MediaItem from "./MediaItem";
import { PlaylistWithCover } from "@/actions/getPlaylists";
import Image from "next/image";

interface LibraryProps {
  songs: Song[];
  playlists?: PlaylistWithCover[];
}

const Library: React.FC<LibraryProps> = ({ songs, playlists = [] }) => {
  const authModal = useAuthModal();
  const uploadModal = useUploadModal();
  const playlistModal = usePlaylistModal();
  const { user } = useUser();
  const onPlay = useOnPlay(songs);
  const player = usePlayer();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();
  const pathname = usePathname();

  const onClick = () => {
    if (!user) {
      return authModal.onOpen();
    }
    return uploadModal.onOpen();
  };

  const onCreatePlaylist = () => {
    if (!user) {
      return authModal.onOpen();
    }
    return playlistModal.onOpen();
  };

  const handleDeleteSong = async (
    e: React.MouseEvent<HTMLButtonElement>,
    song: Song,
  ) => {
    e.stopPropagation();

    if (!user) {
      return authModal.onOpen();
    }

    const confirmed = window.confirm(`Delete "${song.title}" permanently?`);
    if (!confirmed) return;

    const { error: songStorageError } = await supabaseClient.storage
      .from("songs")
      .remove([song.song_path]);

    const { error: imageStorageError } = await supabaseClient.storage
      .from("images")
      .remove([song.image_path]);

    if (songStorageError || imageStorageError) {
      toast.error("Failed to remove media files from storage.");
      return;
    }

    const { error: dbError } = await supabaseClient
      .from("songs")
      .delete()
      .eq("id", song.id);

    if (dbError) {
      toast.error(dbError.message);
      return;
    }

    if (player.activeId === String(song.id)) {
      player.reset();
    }

    toast.success("Song deleted and storage freed");
    router.refresh();
  };

  const handleAddSongToPlaylist = async (
    playlistId: string,
    songId: string,
  ) => {
    if (!user) {
      return authModal.onOpen();
    }

    if (!playlistId) return;

    const { error } = await supabaseClient.from("playlist_songs").insert({
      playlist_id: playlistId,
      song_id: songId,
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
    router.refresh();
  };

  const handleDeletePlaylist = async (
    playlistId: string,
    playlistName: string,
    redirectToHome = false,
  ) => {
    if (!user) {
      return authModal.onOpen();
    }

    const confirmed = window.confirm(
      `Delete playlist "${playlistName}"? Songs inside won't be deleted from your library.`,
    );
    if (!confirmed) return;

    const { error } = await supabaseClient
      .from("playlists")
      .delete()
      .eq("id", playlistId);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Playlist deleted");
    router.refresh();

    if (redirectToHome || pathname === `/playlist/${playlistId}`) {
      router.push("/");
    }
  };

  const getPlaylistCoverUrl = (imagePath?: string | null) => {
    if (!imagePath) return null;
    return supabaseClient.storage.from("images").getPublicUrl(imagePath).data
      .publicUrl;
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-5 pt-4">
        <div className="inline-flex items-center gap-x-2">
          <TbPlaylist className="text-neutral-400" size={26} />
          <p className="text-neutral-400 font-medium text-md">Your library</p>
        </div>
        <div className="flex items-center gap-x-2">
          <MdCreateNewFolder
            onClick={onCreatePlaylist}
            size={20}
            title="Create playlist"
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
          <AiOutlinePlus
            onClick={onClick}
            size={20}
            title="Upload song"
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
        </div>
      </div>

      {/* Created Playlists */}
      {playlists.length > 0 && (
        <div className="flex flex-col gap-y-1 mt-3 px-3">
          {playlists.map((playlist) => {
            const coverPath =
              playlist.image_path || playlist.first_song_image_path || null;
            const coverUrl = coverPath
              ? supabaseClient.storage.from("images").getPublicUrl(coverPath)
                  .data.publicUrl
              : null;

            return (
              <div
                key={playlist.id}
                className="group flex items-center justify-between gap-x-1 w-full px-2 py-2 rounded-md text-neutral-300 hover:text-white hover:bg-neutral-800/50 transition"
              >
                <button
                  type="button"
                  onClick={() => router.push(`/playlist/${playlist.id}`)}
                  className="flex items-center gap-x-3 flex-1 overflow-hidden text-left"
                >
                  <div className="relative flex items-center justify-center h-11 w-11 rounded-md bg-neutral-800 text-neutral-300 shrink-0 overflow-hidden">
                    {coverUrl ? (
                      <Image
                        src={coverUrl}
                        alt={playlist.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <TbPlaylist size={22} />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <p className="text-sm font-medium truncate">
                      {playlist.name}
                    </p>
                    <p className="text-xs text-neutral-400">Playlist</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeletePlaylist(playlist.id, playlist.name);
                  }}
                  title="Delete playlist"
                  aria-label={`Delete ${playlist.name}`}
                  className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-400 transition p-1.5 rounded-full hover:bg-neutral-700/60 shrink-0"
                >
                  <MdDeleteOutline size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Uploaded Songs */}
      <div className="flex flex-col gap-y-2 mt-4 px-3">
        {songs.map((song) => (
          <div
            key={song.id}
            className="group flex items-center justify-between gap-x-1 rounded-md hover:bg-neutral-800/40 pr-1"
          >
            <div className="flex-1 overflow-hidden">
              <MediaItem onClick={(id: string) => onPlay(id)} data={song} />
            </div>

            {user?.id === song.user_id && (
              <button
                type="button"
                onClick={(e) => handleDeleteSong(e, song)}
                title="Delete song"
                aria-label={`Delete ${song.title}`}
                className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-400 transition p-1.5 rounded-full hover:bg-neutral-700/60 shrink-0"
              >
                <MdDeleteOutline size={18} />
              </button>
            )}

            {user?.id === song.user_id && playlists.length > 0 && (
              <select
                aria-label={`Add ${song.title} to playlist`}
                defaultValue=""
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const targetId = e.target.value;
                  e.target.value = "";
                  handleAddSongToPlaylist(targetId, String(song.id));
                }}
                className="opacity-0 group-hover:opacity-100 bg-neutral-800 text-neutral-200 text-xs rounded px-1.5 py-1 border border-neutral-700 cursor-pointer transition max-w-[90px]"
              >
                <option value="" disabled>
                  + Folder
                </option>
                {playlists.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Library;
