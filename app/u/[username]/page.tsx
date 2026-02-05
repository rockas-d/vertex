"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Settings, Loader2 } from "lucide-react";
import { Header } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth";
import { createClient } from "@/lib/supabase/client";

interface ProfileData {
  id: string;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

interface Visualization {
  id: string;
  title: string;
  visualization_type: string;
  created_at: string;
}

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user } = useAuth();
  const supabase = createClient();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [visualizations, setVisualizations] = useState<Visualization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const isOwnProfile = user?.id === profile?.id;

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, avatar_url, bio, created_at")
        .eq("username", username.toLowerCase())
        .single();

      if (profileError || !profileData) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      setProfile(profileData);

      const { data: vizData } = await supabase
        .from("visualizations")
        .select("id, title, visualization_type, created_at")
        .eq("user_id", profileData.id)
        .eq("is_public", true)
        .order("created_at", { ascending: false })
        .limit(20);

      setVisualizations(vizData || []);
      setIsLoading(false);
    };

    if (username) {
      fetchProfile();
    }
  }, [username, supabase]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="min-h-screen pt-16 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      </>
    );
  }

  if (notFound) {
    return (
      <>
        <Header />
        <main className="min-h-screen pt-16">
          <div className="container-full section-padding max-w-2xl text-center">
            <h1 className="text-4xl font-black tracking-tight mb-4">User not found</h1>
            <p className="text-muted-foreground mb-8">
              The user @{username} doesn&apos;t exist or hasn&apos;t set up their profile yet.
            </p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16">
        <div className="container-full section-padding max-w-4xl">
          {isOwnProfile && (
            <div className="flex justify-end mb-6">
              <Link href="/settings">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-start gap-6 mb-12">
            {profile?.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt={profile.username || "User"}
                width={120}
                height={120}
                className="rounded-full border-2 border-border"
                unoptimized
              />
            ) : (
              <div className="w-[120px] h-[120px] rounded-full bg-muted flex items-center justify-center text-4xl font-bold">
                {profile?.username?.[0]?.toUpperCase() || "?"}
              </div>
            )}

            <div className="flex-1">
              <h1 className="text-3xl font-black tracking-tight mb-2">
                @{profile?.username}
              </h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Joined {formatDate(profile?.created_at || "")}</span>
              </div>
              {profile?.bio && (
                <p className="mt-4 text-sm text-muted-foreground whitespace-pre-wrap">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <section>
            <h2 className="text-xl font-semibold mb-6">
              Public Visualizations
              {visualizations.length > 0 && (
                <span className="ml-2 text-muted-foreground font-normal">
                  ({visualizations.length})
                </span>
              )}
            </h2>

            {visualizations.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <p className="text-muted-foreground">
                  {isOwnProfile
                    ? "You haven't shared any visualizations yet."
                    : "No public visualizations yet."}
                </p>
                {isOwnProfile && (
                  <Link href="/playground" className="mt-4 inline-block">
                    <Button>Create Your First</Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {visualizations.map((viz) => (
                  <Link
                    key={viz.id}
                    href={`/u/${username}/v/${viz.id}`}
                    className="rounded-xl border border-border bg-card p-4 hover:border-primary transition-colors"
                  >
                    <h3 className="font-medium mb-1">{viz.title}</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="capitalize">{viz.visualization_type.replace("-", " ")}</span>
                      <span>{formatDate(viz.created_at)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
