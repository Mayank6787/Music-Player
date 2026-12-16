# Solovia

A full-stack music streaming web application built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **Supabase**, featuring user authentication, song & cover-image uploads, search by title, liked songs, and a persistent audio player.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, `tailwind-merge`, Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-slider`)
- **Backend & Storage:** Supabase (Auth, PostgreSQL, Storage buckets for `songs` and `images`)
- **State & Audio:** Zustand, `use-sound` (Howler), `react-hook-form`, `react-hot-toast`

## Features

- **Music Feed & Playback:** Browse uploaded tracks, play/pause, skip to previous/next track, adjust volume, and mute from a persistent bottom player bar.
- **User Library & Uploads:** Authenticated users can upload `.mp3` tracks and cover artwork directly to Supabase Storage and save metadata in the `songs` table.
- **Search & Liked Songs:** Filter songs by title on `/search` and toggle favorites backed by `liked_songs`.
- **Responsive Layout:** Desktop sidebar + library rail with mobile navigation support.

## Environment Variables

Create a `.env.local` file in the project root with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key