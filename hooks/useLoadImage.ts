import { Song } from "@/types";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

const useLoadImage = (song:Song) =>{
  const supabaseClient = useSupabaseClient(); 

  if(!song){
    return null; 
  }
  // In useLoadImage.ts:
if (!song?.image_path) return null;
if (song.image_path.startsWith("http")) return song.image_path;
// ...existing supabaseClient.storage.from("images").getPublicUrl(...)

  const {data:ImageData} = supabaseClient.storage.from('images').getPublicUrl(song.image_path); 


  return ImageData.publicUrl; 
}

export default useLoadImage 