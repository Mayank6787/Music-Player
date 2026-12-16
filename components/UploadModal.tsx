"use client";

import useUploadModal from "@/hooks/useUploadModal";
import Modal from "./Modal";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { useState } from "react";
import Input from "./Input";
import Button from "./Button";
import toast from "react-hot-toast";
import { useUser } from "@/hooks/useUser";
import uniqid from "uniqid";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useRouter } from "next/navigation";

const UploadModal = () => {
  const [isLoading, setIsLoading] = useState(false);
  const uploadModal = useUploadModal();
  const { user } = useUser();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();

  const { register, handleSubmit, reset } = useForm<FieldValues>({
    defaultValues: {
      author: "",
      title: "",
      song: null,
      image: null,
    },
  });

  const onChange = (open: boolean) => {
    if (!open) {
      reset();
      uploadModal.onClose();
    }
  };

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    try {
      setIsLoading(true);

      const imageFile = values.image?.[0];
      const songFile = values.song?.[0];

      if (!imageFile || !songFile || !user) {
        toast.error("Missing fields or user session");
        return;
      }

      const uniqueID = uniqid();
      const safeTitle = (values.title || "track")
        .toString()
        .trim()
        .replace(/[^a-zA-Z0-9-_]/g, "-");

      const { data: songData, error: songError } = await supabaseClient.storage
        .from("songs")
        .upload(`song-${safeTitle}-${uniqueID}`, songFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (songError || !songData?.path) {
        toast.error(songError?.message || "Failed to upload song");
        return;
      }

      const { data: imageData, error: imageError } =
        await supabaseClient.storage
          .from("images")
          .upload(`image-${safeTitle}-${uniqueID}`, imageFile, {
            cacheControl: "3600",
            upsert: false,
          });

      if (imageError || !imageData?.path) {
        toast.error(imageError?.message || "Failed to upload image");
        return;
      }

      const { error: supabaseError } = await supabaseClient
        .from("songs")
        .insert({
          user_id: user.id,
          title: values.title.trim(),
          author: values.author.trim(),
          image_path: imageData.path,
          song_path: songData.path,
        });

      if (supabaseError) {
        toast.error(supabaseError.message);
        return;
      }

      router.refresh();
      toast.success("Song uploaded!");
      reset();
      uploadModal.onClose();
    } catch {
      toast.error("Something went wrong while uploading");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title="Add a song"
      description="Upload an MP3 file and cover image"
      isOpen={uploadModal.isOpen}
      onChange={onChange}
    >
      <form className="flex flex-col gap-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          id="title"
          placeholder="Song title"
          disabled={isLoading}
          {...register("title", { required: true })}
        />

        <Input
          id="author"
          placeholder="Song author"
          disabled={isLoading}
          {...register("author", { required: true })}
        />

        <div>
          <div className="pb-1 text-sm text-neutral-300">Select an MP3 file</div>
          <Input
            id="song"
            type="file"
            accept=".mp3,audio/*"
            disabled={isLoading}
            {...register("song", { required: true })}
          />
        </div>

        <div>
          <div className="pb-1 text-sm text-neutral-300">Select a cover image</div>
          <Input
            id="image"
            type="file"
            accept="image/*"
            disabled={isLoading}
            {...register("image", { required: true })}
          />
        </div>

        <Button disabled={isLoading} type="submit">
          {isLoading ? "Uploading..." : "Create"}
        </Button>
      </form>
    </Modal>
  );
};

export default UploadModal;