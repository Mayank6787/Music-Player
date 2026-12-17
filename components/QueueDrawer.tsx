"use client";

import useGetSongById from "@/hooks/useGetSongById";
import usePlayer from "@/hooks/usePlayer";
import useQueue from "@/hooks/useQueue";
import { IoClose } from "react-icons/io5";
import { MdDeleteOutline } from "react-icons/md";
import MediaItem from "./MediaItem";

const QueueSongRow = ({
  id,
  onClickRow,
  onRemove,
}: {
  id: string;
  onClickRow: () => void;
  onRemove?: () => void;
}) => {
  const player = usePlayer();
  const { song } = useGetSongById(id);

  const resolvedSong = song || player.songMap[String(id)];

  if (!resolvedSong) return null;

  return (
    <div className="flex items-center justify-between gap-x-2 pr-2 group rounded-md hover:bg-neutral-800/50">
      <div className="flex-1 overflow-hidden">
        <MediaItem data={resolvedSong} onClick={onClickRow} />
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          title="Remove from queue"
          aria-label="Remove from queue"
          className="text-neutral-400 hover:text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
        >
          <MdDeleteOutline size={18} />
        </button>
      )}
    </div>
  );
};

const QueueDrawer = () => {
  const queue = useQueue();
  const player = usePlayer();
  const { song } = useGetSongById(player.activeId);

  const currentSong =
    song ||
    player.activeSong ||
    (player.activeId ? player.songMap[String(player.activeId)] : undefined);

  if (!queue.isQueueOpen) return null;

  const currentIndex = player.ids.findIndex(
    (id) => String(id) === String(player.activeId)
  );
  const upcomingContextIds =
    currentIndex >= 0 ? player.ids.slice(currentIndex + 1) : [];

  return (
    <aside
      className="
        fixed
        right-2
        bottom-[88px]
        top-2
        w-[340px]
        max-w-[calc(100vw-16px)]
        bg-neutral-900
        border
        border-neutral-800
        rounded-lg
        z-50
        flex
        flex-col
        overflow-hidden
        shadow-2xl
      "
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
        <h2 className="text-white font-semibold text-base">Queue</h2>
        <div className="flex items-center gap-x-3">
          {queue.queue.length > 0 && (
            <button
              type="button"
              onClick={() => queue.clearQueue()}
              className="text-xs text-neutral-400 hover:text-white transition"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => queue.onCloseQueue()}
            aria-label="Close queue"
            className="text-neutral-400 hover:text-white transition p-1 rounded-full hover:bg-neutral-800"
          >
            <IoClose size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-y-5">
        {/* Now Playing */}
        <div>
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
            Now Playing
          </p>
          {currentSong ? (
            <MediaItem data={currentSong} />
          ) : (
            <p className="text-sm text-neutral-500 px-2">Nothing playing</p>
          )}
        </div>

        {/* Next in Queue (Manual) */}
        <div>
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
            Next in Queue ({queue.queue.length})
          </p>
          {queue.queue.length === 0 ? (
            <p className="text-sm text-neutral-500 px-2">
              Hover any song and click the queue icon to line it up next.
            </p>
          ) : (
            <div className="flex flex-col gap-y-1">
              {queue.queue.map((songId, index) => (
                <QueueSongRow
                  key={`${songId}-${index}`}
                  id={String(songId)}
                  onClickRow={() => {
                    queue.removeFromQueueAt(index);
                    player.setId(String(songId));
                  }}
                  onRemove={() => queue.removeFromQueueAt(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Next From Queue (Remaining list/feed context) */}
        <div>
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2">
            Next From Queue
          </p>
          {upcomingContextIds.length === 0 ? (
            <p className="text-sm text-neutral-500 px-2">
              No remaining songs after this track.
            </p>
          ) : (
            <div className="flex flex-col gap-y-1">
              {upcomingContextIds.map((songId, index) => (
                <QueueSongRow
                  key={`ctx-${songId}-${index}`}
                  id={String(songId)}
                  onClickRow={() => player.setId(String(songId))}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default QueueDrawer;