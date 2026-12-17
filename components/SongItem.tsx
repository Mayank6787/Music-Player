"use client";

import useAddToPlaylistModal from "@/hooks/useAddToPlaylistModal";
import useAuthModal from "@/hooks/useAuthModal";
import useLoadImage from "@/hooks/useLoadImage";
import usePlayer from "@/hooks/usePlayer";
import useQueue from "@/hooks/useQueue";
import { useUser } from "@/hooks/useUser";
import { Song } from "@/types";
import Image from "next/image";
import toast from "react-hot-toast";
import { MdPlaylistAdd, MdQueueMusic } from "react-icons/md";
import PlayButton from "./PlayButton";

interface SongItemProps {
  data: Song;
  onClick: (id: string) => void;
}

const SongItem: React.FC<SongItemProps> = ({ data, onClick }) => {
  const imagePath = useLoadImage(data);
  const player = usePlayer();
  const queue = useQueue();
  const addToPlaylistModal = useAddToPlaylistModal();
  const authModal = useAuthModal();
  const { user } = useUser();

  const isExternalSong = data.user_id === "api-catalog";
  const songId = String(data.id);

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!user) {
      return authModal.onOpen();
    }
    addToPlaylistModal.onOpen(songId);
  };

  const handleAddToQueue = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    player.registerSongs([data]);

    if (!player.activeId) {
      player.setActiveSong(data);
      player.setId(songId);
      return;
    }

    queue.addToQueue(songId);
    toast.success("Added to queue");
  };

  return (
    <div
      onClick={() => onClick(songId)}
      className="
        relative
        group
        flex
        flex-col
        items-center
        justify-center
        rounded-md
        overflow-hidden
        gap-x-4
        bg-neutral-400/5
        cursor-pointer
        hover:bg-neutral-400/10
        transition
        p-3
      "
    >
      <div className="relative aspect-square w-full h-full rounded-md overflow-hidden">
        <Image
          className="object-cover"
          src={imagePath || "/images/liked.png"}
          fill
          alt={data.title || "Image"}
        />
      </div>

      <div className="flex flex-col items-start w-full pt-4 gap-y-1">
        <p className="font-semibold truncate w-full">{data.title}</p>
        <p className="text-neutral-400 text-sm pb-4 w-full truncate">
          By {data.author}
        </p>
      </div>

      <div className="absolute bottom-24 right-5 flex items-center gap-x-2">
        {!isExternalSong && (
          <button
            type="button"
            onClick={handleAddClick}
            title="Add to playlist"
            aria-label={`Add ${data.title} to playlist`}
            className="
              opacity-0
              group-hover:opacity-100
              translate-y-1/4
              group-hover:translate-y-0
              transition
              rounded-full
              flex
              items-center
              justify-center
              bg-neutral-900/90
              text-neutral-200
              hover:text-white
              p-3
              drop-shadow-md
              hover:scale-110
            "
          >
            <MdPlaylistAdd size={20} />
          </button>
        )}

        <button
          type="button"
          onClick={handleAddToQueue}
          title="Add to queue"
          aria-label="Add to queue"
          className="
            opacity-0
            group-hover:opacity-100
            translate-y-1/4
            group-hover:translate-y-0
            transition
            rounded-full
            flex
            items-center
            justify-center
            bg-neutral-900/90
            text-neutral-200
            hover:text-white
            p-3
            drop-shadow-md
            hover:scale-110
          "
        >
          <MdQueueMusic size={20} />
        </button>

        <PlayButton />
      </div>
    </div>
  );
};

export default SongItem;