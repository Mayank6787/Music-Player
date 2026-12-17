"use client";

import useLoadImage from "@/hooks/useLoadImage";
import usePlayer from "@/hooks/usePlayer";
import useQueue from "@/hooks/useQueue";
import { Song } from "@/types";
import Image from "next/image";
import toast from "react-hot-toast";
import { MdQueueMusic } from "react-icons/md";
import { MdPlaylistPlay } from "react-icons/md";

interface MediaItemProps {
  data: Song;
  onClick?: (id: string) => void;
}

const MediaItem: React.FC<MediaItemProps> = ({ data, onClick }) => {
  const imageUrl = useLoadImage(data);
  const player = usePlayer();
  const queue = useQueue();

  const handleClick = () => {
    if (onClick) {
      return onClick(data.id);
    }
  };

  const handleAddToQueue = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (!player.activeId) {
      player.setId(String(data.id));
      return;
    }

    queue.addToQueue(String(data.id));
    toast.success("Added to queue");
  };

  const handlePlayNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (!player.activeId) {
      player.setId(String(data.id));
      return;
    }

    queue.playNext(String(data.id));
    toast.success("Playing next");
  };

  return (
    <div
      onClick={handleClick}
      className="group flex items-center justify-between gap-x-3 cursor-pointer hover:bg-neutral-800/50 w-full p-2 rounded-md"
    >
      <div className="flex items-center gap-x-3 overflow-hidden">
        <div className="relative rounded-md min-h-[48px] min-w-[48px] overflow-hidden">
          <Image
            fill
            src={imageUrl || "/images/liked.png"}
            alt={data.title || "Media Item"}
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-y-1 overflow-hidden">
          <p className="text-white truncate">{data.title}</p>
          <p className="text-neutral-400 text-sm truncate">{data.author}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={handlePlayNext}
        title="Play next"
        aria-label="Play next"
        className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-white transition p-1.5 rounded-full hover:bg-neutral-700/60"
      >
        <MdPlaylistPlay size={20} />
      </button>

      <button
        type="button"
        onClick={handleAddToQueue}
        title="Add to queue"
        aria-label="Add to queue"
        className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-white transition p-1.5 rounded-full hover:bg-neutral-700/60 shrink-0"
      >
        <MdQueueMusic size={20} />
      </button>
    </div>
  );
};

export default MediaItem;
