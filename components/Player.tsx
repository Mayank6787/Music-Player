"use client";

import useGetSongsById from "@/hooks/useGetSongById";
import useLoadSongUrl from "@/hooks/useLoadSongUrl";
import usePlayer from "@/hooks/usePlayer";
import PlayerContent from "./PlayerContent";

const Player = () => {
  const player = usePlayer();
  const { song } = useGetSongsById(player.activeId);

  const resolvedSong =
    song ||
    player.activeSong ||
    (player.activeId ? player.songMap[String(player.activeId)] : undefined);

  const songUrl = useLoadSongUrl(resolvedSong);

  if (!resolvedSong || !songUrl || !player.activeId) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-black h-[96px] flex flex-col overflow-hidden">
      <PlayerContent key={songUrl} song={resolvedSong} songUrl={songUrl} />
    </div>
  );
};

export default Player;