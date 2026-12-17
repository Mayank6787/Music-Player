"use client";

import AddToPlaylistModal from "@/components/AddToPlaylistModal";
import AuthModal from "@/components/AuthModal";
import Modal from "@/components/Modal";
import PlaylistModal from "@/components/PlaylistModal";
import UploadModal from "@/components/UploadModal";
import { useEffect, useState } from "react";

const ModalProvider = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <AuthModal />
      <UploadModal />
      <PlaylistModal />
      <AddToPlaylistModal />
    </>
  );
};

export default ModalProvider;