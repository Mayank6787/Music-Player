"use client";

import usePlaylistModal from "@/hooks/usePlaylistModal";
import { useUser } from "@/hooks/useUser";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import Button from "./Button";
import Input from "./Input";
import Modal from "./Modal";

const PlaylistModal = () => {
  const playlistModal = usePlaylistModal();
  const { user } = useUser();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();

  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onChange = (open: boolean) => {
    if (!open) {
      setName("");
      setImageFile(null);
      playlistModal.onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    if (!name.trim()) {
      toast.error("Playlist name is required");
      return;
    }

    setIsLoading(true);
    try {
      let imagePath: string | null = null;

      if (imageFile) {
        const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const { data: imageData, error: imageError } =
          await supabaseClient.storage
            .from("images")
            .upload(`playlist-${user.id}-${uniqueId}`, imageFile, {
              cacheControl: "3600",
              upsert: false,
            });

        if (imageError) {
          toast.error("Failed to upload cover image.");
          setIsLoading(false);
          return;
        }

        imagePath = imageData.path;
      }

      const { error } = await supabaseClient.from("playlists").insert({
        user_id: user.id,
        name: name.trim(),
        image_path: imagePath,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Playlist created!");
      setName("");
      setImageFile(null);
      playlistModal.onClose();
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title="Create a playlist"
      description="Group your favorite songs into a custom folder"
      isOpen={playlistModal.isOpen}
      onChange={onChange}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-y-4">
        <Input
          id="playlist-name"
          disabled={isLoading}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Late Night Coding"
        />

        <div>
          <p className="pb-1 text-sm text-neutral-300">
            Cover image <span className="text-neutral-500">(optional)</span>
          </p>
          <Input
            id="playlist-image"
            type="file"
            disabled={isLoading}
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </div>

        <Button disabled={isLoading} type="submit">
          Create
        </Button>
      </form>
    </Modal>
  );
};

export default PlaylistModal;