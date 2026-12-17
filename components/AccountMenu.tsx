"use client";

import useAuthModal from "@/hooks/useAuthModal";
import { useUser } from "@/hooks/useUser";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaUserAlt } from "react-icons/fa";
import { FiExternalLink } from "react-icons/fi";

const AccountMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const supabaseClient = useSupabaseClient();
  const authModal = useAuthModal();
  const { user } = useUser();

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleLogout = async () => {
    setIsOpen(false);
    const { error } = await supabaseClient.auth.signOut();
    router.refresh();
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Logged out");
    }
  };

  const goTo = (path: string) => {
    setIsOpen(false);
    router.push(path);
  };

  const menuItems = [
    {
      label: "Account",
      external: true,
      onClick: () => goTo("/account"),
    },
    {
      label: "Profile",
      external: false,
      onClick: () => goTo("/profile"),
    },
    {
      label: "Recents",
      external: false,
      onClick: () => goTo("/recents"),
    },
    {
      label: "Upgrade to Premium",
      external: true,
      onClick: () => goTo("/subscription"),
    },
    {
      label: "Support",
      external: true,
      onClick: () => goTo("/support"),
    },
    {
      label: "Download",
      external: true,
      onClick: () => goTo("/download"),
    },
    {
      label: "Settings",
      external: false,
      onClick: () => goTo("/settings"),
    },
  ];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!user) {
            return authModal.onOpen();
          }
          setIsOpen((prev) => !prev);
        }}
        aria-label="Account menu"
        className="
          h-9
          w-9
          rounded-full
          bg-neutral-800
          border
          border-neutral-700
          flex
          items-center
          justify-center
          text-white
          hover:border-neutral-500
          transition
        "
      >
        <FaUserAlt size={15} />
      </button>

      {isOpen && user && (
        <div
          className="
            absolute
            right-0
            mt-2
            w-64
            rounded-md
            bg-neutral-900
            border
            border-neutral-800
            shadow-2xl
            py-1.5
            z-50
            text-sm
            text-neutral-200
          "
        >
          {menuItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="
                w-full
                px-4
                py-2.5
                flex
                items-center
                justify-between
                text-left
                hover:bg-neutral-800/80
                hover:text-white
                transition
              "
            >
              <span>{item.label}</span>
              {item.external && (
                <FiExternalLink size={15} className="text-neutral-400 shrink-0" />
              )}
            </button>
          ))}

          <button
            type="button"
            onClick={handleLogout}
            className="
              w-full
              px-4
              py-2.5
              flex
              items-center
              justify-between
              text-left
              hover:bg-neutral-800/80
              hover:text-white
              transition
            "
          >
            <span>Log out</span>
          </button>

          <div className="my-1.5 border-t border-neutral-800" />

          <div className="px-4 py-2">
            <p className="text-xs font-semibold text-white">Your Updates</p>
            <p className="text-xs text-neutral-400 mt-1">
              You&apos;re all caught up
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;