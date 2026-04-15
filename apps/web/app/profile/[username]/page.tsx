import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createClient();

  // Fetch profile
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error || !profile) {
    notFound();
  }

  // Check if current user is viewing own profile
  const { data: { user } } = await supabase.auth.getUser();
  const isOwner = user?.id === profile.id;

  // Fetch user's reviews
  // Fetch reviews with album data
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*, albums(id, mbid, title, artist_name, cover_art_url, primary_type)")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <ProfileClient
      profile={profile}
      isOwner={isOwner}
      reviews={reviews || []}
    />
  );
}
