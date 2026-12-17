"use client";

import { Song } from "@/types";
import MediaItem from "./MediaItem";
import LikeButton from "./LikeButton";
import { BsPauseFill, BsPlayFill } from "react-icons/bs";
import { AiFillStepBackward, AiFillStepForward } from "react-icons/ai";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import Slider from "./Slider";
import usePlayer from "@/hooks/usePlayer";
import { useEffect, useState } from "react";
import useSound from "use-sound";
import useQueue from "@/hooks/useQueue";
import { MdQueueMusic } from "react-icons/md";

interface PlayerContentProps {
  song: Song;
  songUrl: string;
}

const PlayerContent: React.FC<PlayerContentProps> = ({ song, songUrl }) => {
  const player = usePlayer();
  const [volume, setVolume] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const queue = useQueue();

  const Icon = isPlaying ? BsPauseFill : BsPlayFill;
  const VolumeIcon = volume === 0 ? HiSpeakerXMark : HiSpeakerWave;

  const toggleQueue = () => {
    if (queue.isQueueOpen) {
      queue.onCloseQueue();
    } else {
      queue.onOpenQueue();
    }
  };

  const onPlayNext = () => {
    if (player.ids.length === 0) return;

    const queuedSongId = useQueue.getState().shiftQueue();
    if (queuedSongId) {
      player.setId(queuedSongId);
      return;
    }

    const currentIndex = player.ids.findIndex((id) => id === player.activeId);
    const nextSong = player.ids[currentIndex + 1];

    if (!nextSong) {
      return player.setId(player.ids[0]);
    }

    player.setId(nextSong);
  };

  const onPlayPrevious = () => {
    if (player.ids.length === 0) {
      return;
    }

    const currentIndex = player.ids.findIndex((id) => id === player.activeId);
    const previousSong = player.ids[currentIndex - 1];

    if (!previousSong) {
      return player.setId(player.ids[player.ids.length - 1]);
    }

    player.setId(previousSong);
  };

  const [play, { pause, sound, duration }] = useSound(songUrl, {
    volume,
    onplay: () => setIsPlaying(true),
    onend: () => {
      setIsPlaying(false);
      onPlayNext();
    },
    onpause: () => setIsPlaying(false),
    format: ["mp3"],
  });

  const totalSeconds = duration ? duration / 1000 : 0;

  useEffect(() => {
    sound?.play();

    return () => {
      sound?.unload();
    };
  }, [sound]);

  useEffect(() => {
    if (!sound || !isPlaying) return;

    const interval = setInterval(() => {
      const seek = sound.seek();
      if (typeof seek === "number") {
        setCurrentTime(seek);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [sound, isPlaying]);

  const handlePlay = () => {
    if (!isPlaying) {
      play();
    } else {
      pause();
    }
  };

  const handleSeek = (value: number) => {
    setCurrentTime(value);
    sound?.seek(value);
  };

  const toggleMute = () => {
    setVolume((prev) => (prev === 0 ? 1 : 0));
  };

  const formatTime = (secs: number) => {
    if (!secs || Number.isNaN(secs)) return "0:00";
    const mins = Math.floor(secs / 60);
    const rem = Math.floor(secs % 60);
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
  };


return (
    <div className="grid grid-cols-2 md:grid-cols-3 h-full">
      <div className="flex w-full justify-start">
        <div className="flex items-center gap-x-4">
          <MediaItem data={song} />
          <LikeButton songId={song.id} />
        </div>
      </div>

      <div className="flex md:hidden col-auto w-full justify-end items-center">
        <div
          onClick={handlePlay}
          className="h-10 w-10 flex items-center justify-center rounded-full bg-white p-1 cursor-pointer"
        >
          <Icon size={30} className="text-black" />
        </div>
      </div>

      <div className="hidden h-full md:flex flex-col justify-center items-center w-full max-w-[722px] gap-y-1.5">
        <div className="flex items-center justify-center gap-x-7">
          <AiFillStepBackward
            onClick={onPlayPrevious}
            size={30}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
          <div
            onClick={handlePlay}
            className="flex items-center justify-center h-10 w-10 cursor-pointer rounded-full bg-white p-1"
          >
            <Icon size={30} className="text-black" />
          </div>
          <AiFillStepForward
            onClick={onPlayNext}
            size={30}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
        </div>

        <div className="flex items-center gap-x-2 w-full px-2">
          <span className="text-[11px] text-neutral-400 w-9 text-right tabular-nums">
            {formatTime(currentTime)}
          </span>
          <Slider
            value={currentTime}
            max={totalSeconds || 1}
            step={0.1}
            onChange={handleSeek}
          />
          <span className="text-[11px] text-neutral-400 w-9 tabular-nums">
            {formatTime(totalSeconds)}
          </span>
        </div>
      </div>

      <div className="hidden md:flex w-full justify-end pr-2">
        <div className="flex items-center gap-x-2 w-[150px]">
          <button
            type="button"
            onClick={toggleQueue}
            title="Queue"
            aria-label="Toggle queue"
            className={`relative shrink-0 transition ${
              queue.isQueueOpen
                ? "text-green-500"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <MdQueueMusic size={22} />
            {queue.queue.length > 0 && (
              <span className="absolute -top-1 -right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-green-500 text-black text-[10px] font-bold flex items-center justify-center">
                {queue.queue.length}
              </span>
            )}
          </button>
          <VolumeIcon
            onClick={toggleMute}
            className="cursor-pointer text-white shrink-0"
            size={27}
          />
          <Slider value={volume} onChange={(value) => setVolume(value)} />
        </div>
      </div>
    </div>
  );
};

export default PlayerContent;
