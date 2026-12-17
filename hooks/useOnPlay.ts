import useAuthModal from "@/hooks/useAuthModal";
import usePlayer from "@/hooks/usePlayer";
import { useUser } from "@/hooks/useUser";
import { Song } from "@/types";

const useOnPlay = (songs: Song[]) => {
  const player = usePlayer();
  const authModal = useAuthModal();
  const { user } = useUser();

  const onPlay = (id: string) => {
    if (!user) {
      return authModal.onOpen();
    }

    const stringId = String(id);
    player.registerSongs(songs);
    player.setIds(songs.map((song) => String(song.id)));
    player.setId(stringId);

    const clickedSong = songs.find((song) => String(song.id) === stringId);
    if (clickedSong) {
      player.setActiveSong(clickedSong);
    }
  };

  return onPlay;
};

export default useOnPlay;