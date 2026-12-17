"use client";

import usePlayer from "@/hooks/usePlayer";
import useQueue from "@/hooks/useQueue";
import { Song } from "@/types";
import { useEffect, useRef, useState } from "react";
import { AiFillStepBackward, AiFillStepForward } from "react-icons/ai";
import { BsPauseFill, BsPlayFill } from "react-icons/bs";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import { MdQueueMusic } from "react-icons/md";
import { RiRepeat2Line } from "react-icons/ri";
import useSound from "use-sound";
import LikeButton from "./LikeButton";
import MediaItem from "./MediaItem";
import Slider from "./Slider";

interface PlayerContentProps {
  song: Song;
  songUrl: string;
}

const MAX_LOOPS = 3;

const PlayerContent: React.FC<PlayerContentProps> = ({ song, songUrl }) => {
  const player = usePlayer();
  const [volume, setVolume] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loopCount, setLoopCount] = useState(0);

  const remainingLoopsRef = useRef(0);
  const isLoopingNextRef = useRef(false);
  const loopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soundRef = useRef<ReturnType<typeof useSound>[1]["sound"]>(null);
  const playRef = useRef<ReturnType<typeof useSound>[0] | null>(null);

  const queue = useQueue();

  const Icon = isPlaying ? BsPauseFill : BsPlayFill;
  const VolumeIcon = volume === 0 ? HiSpeakerXMark : HiSpeakerWave;

  const syncLoopCount = (nextCount: number) => {
    remainingLoopsRef.current = nextCount;
    setLoopCount(nextCount);
  };

  const handleToggleLoop = () => {
    if (loopCount >= MAX_LOOPS) {
      syncLoopCount(0);
      return;
    }
    syncLoopCount(loopCount + 1);
  };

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

    const currentIndex = player.ids.findIndex(
      (id) => String(id) === String(player.activeId),
    );
    const nextSong = player.ids[currentIndex + 1];

    if (!nextSong) {
      return player.setId(String(player.ids[0]));
    }

    player.setId(String(nextSong));
  };

  const onPlayPrevious = () => {
    if (player.ids.length === 0) {
      return;
    }

    const currentIndex = player.ids.findIndex(
      (id) => String(id) === String(player.activeId),
    );
    const previousSong = player.ids[currentIndex - 1];

    if (!previousSong) {
      return player.setId(String(player.ids[player.ids.length - 1]));
    }

    player.setId(String(previousSong));
  };

  const [play, { pause, sound, duration }] = useSound(songUrl, {
    volume,
    onplay: () => {
      isLoopingNextRef.current = false;
      setIsPlaying(true);
    },
    onend: () => {
      setIsPlaying(false);

      if (remainingLoopsRef.current > 0) {
        const nextRemaining = remainingLoopsRef.current - 1;
        syncLoopCount(nextRemaining);
        setCurrentTime(0);
        isLoopingNextRef.current = true;

        if (loopTimeoutRef.current) {
          clearTimeout(loopTimeoutRef.current);
        }

        loopTimeoutRef.current = setTimeout(() => {
          const activeSound = soundRef.current;
          if (!activeSound) return;
          activeSound.stop();
          activeSound.seek(0);
          playRef.current?.();
        }, 60);
        return;
      }

      onPlayNext();
    },
    onpause: () => {
      if (!isLoopingNextRef.current) {
        setIsPlaying(false);
      }
    },
    format: ["mp3"],
  });

  soundRef.current = sound;
  playRef.current = play;

  const totalSeconds = duration ? duration / 1000 : 0;

  // Reset loop & progress ONLY when switching songs/URLs
  useEffect(() => {
    setCurrentTime(0);
    syncLoopCount(0);
    isLoopingNextRef.current = false;

    return () => {
      if (loopTimeoutRef.current) {
        clearTimeout(loopTimeoutRef.current);
      }
    };
  }, [song.id, songUrl]);

  // Single sound lifecycle effect
  useEffect(() => {
    if (!sound) return;

    sound.play();

    return () => {
      sound.unload();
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

  const isLoopActive = loopCount > 0;

  return (
    <div className="flex flex-col justify-between h-full w-full">
      {/* Top-edge full-width scrubber + single timestamp row */}
      <div className="w-full shrink-0">
        <Slider
          value={currentTime}
          max={totalSeconds || 1}
          step={0.1}
          onChange={handleSeek}
          className="h-3"
          trackClassName="h-[3px] rounded-none"
          rangeClassName="bg-green-500"
        />
        <div className="flex items-center justify-between px-4 pt-0.5 text-[10px] text-neutral-400 tabular-nums leading-none">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalSeconds)}</span>
        </div>
      </div>

      {/* Main controls row */}
      <div className="grid grid-cols-2 md:grid-cols-3 items-center flex-1 px-4 pb-2">
        <div className="flex w-full justify-start items-center overflow-hidden">
          <div className="flex items-center gap-x-3 overflow-hidden">
            <div className="overflow-hidden [&>div]:p-1">
              <MediaItem data={song} />
            </div>
            <LikeButton songId={String(song.id)} />
          </div>
        </div>

        <div className="flex md:hidden col-auto w-full justify-end items-center">
          <div
            onClick={handlePlay}
            className="h-10 w-10 flex items-center justify-center rounded-full bg-white p-1 cursor-pointer"
          >
            <Icon size={24} className="text-black" />
          </div>
        </div>

        <div className="hidden md:flex justify-center items-center w-full gap-x-7">
          <AiFillStepBackward
            onClick={onPlayPrevious}
            size={26}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
          <div
            onClick={handlePlay}
            className="flex items-center justify-center h-9 w-9 cursor-pointer rounded-full bg-white p-1 hover:scale-105 transition"
          >
            <Icon size={22} className="text-black" />
          </div>
          <AiFillStepForward
            onClick={onPlayNext}
            size={26}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
        </div>

        <div className="hidden md:flex w-full justify-end">
          <div className="flex items-center gap-x-2.5 w-[180px]">
            {/* Loop button with count centered inside the icon */}
            <button
              type="button"
              onClick={handleToggleLoop}
              title={
                isLoopActive
                  ? `Looping (${loopCount} replay${loopCount > 1 ? "s" : ""} left)`
                  : "Loop song (up to 3 times)"
              }
              aria-label="Loop song"
              className={`relative flex items-center justify-center shrink-0 transition ${
                isLoopActive
                  ? "text-green-500"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <RiRepeat2Line size={24} />
              {isLoopActive && (
                <span className="pointer-events-none text-[9px] font-extrabold leading-none text-green-400 bg-black/90 px-0.5 rounded-full absolute">
                  {loopCount}
                </span>
              )}
            </button>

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
              size={24}
            />
            <Slider
              value={volume}
              onChange={(value) => setVolume(value)}
              className="h-5"
              trackClassName="h-[3px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerContent;