"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, X, Loader2 } from "lucide-react";
import { Header } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, isLoading, refreshProfile } = useAuth();
  const supabase = createClient();

  const [username, setUsername] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [availability, setAvailability] = useState<{
    username: string;
    available: boolean;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const fullName = user?.user_metadata?.full_name || user?.user_metadata?.name || "";

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!isLoading && user && profile && profile.username) {
      router.push("/");
    }
  }, [isLoading, user, profile, router]);

  const shouldCheckUsername = username.length >= 3;

  // Availability is stored with the username it describes, so a stale result
  // never lights up the indicator for a newer value.
  const isAvailable =
    shouldCheckUsername && availability?.username === username
      ? availability.available
      : null;

  useEffect(() => {
    if (!shouldCheckUsername) return;

    const checkUsername = async () => {
      setIsChecking(true);
      setError(null);

      const { data, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("username", username.toLowerCase())
        .maybeSingle();

      if (error) {
        setError("Error checking username");
      } else {
        setAvailability({ username, available: data === null });
      }
      setIsChecking(false);
    };

    const debounce = setTimeout(checkUsername, 500);
    return () => clearTimeout(debounce);
  }, [username, supabase, shouldCheckUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAvailable || username.length < 3) return;

    setIsSaving(true);
    setError(null);

    const { error } = await supabase
      .from("profiles")
      .update({
        username: username.toLowerCase(),
        avatar_url: avatarUrl,
      })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
      setIsSaving(false);
    } else {
      await refreshProfile();
      router.push("/");
    }
  };

  const isValidUsername = /^[a-zA-Z0-9_-]+$/.test(username);

  if (isLoading || !user) {
    return (
      <>
        <Header />
        <main className="min-h-screen pt-16 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black tracking-tight mb-2">
              Welcome to Vertex
            </h1>
            <p className="text-muted-foreground">
              Let&apos;s set up your profile
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col items-center gap-4">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt="Profile"
                  width={96}
                  height={96}
                  className="rounded-full border-2 border-border"
                  unoptimized
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center text-2xl font-bold">
                  {fullName?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              {fullName && (
                <p className="text-lg font-medium">{fullName}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Choose a username
              </label>
              <div className="relative">
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                  placeholder="username"
                  className={cn(
                    "pr-10 lowercase",
                    username.length >= 3 && isAvailable === true && "border-green-500 focus-visible:ring-green-500",
                    username.length >= 3 && isAvailable === false && "border-destructive focus-visible:ring-destructive"
                  )}
                  maxLength={20}
                  autoComplete="off"
                  autoFocus
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {isChecking && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  {!isChecking && username.length >= 3 && isAvailable === true && (
                    <Check className="h-4 w-4 text-green-500" />
                  )}
                  {!isChecking && username.length >= 3 && isAvailable === false && (
                    <X className="h-4 w-4 text-destructive" />
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                3-20 characters. Letters, numbers, underscores, and dashes only.
              </p>
              {username.length >= 3 && isAvailable === false && (
                <p className="text-xs text-destructive">
                  This username is already taken
                </p>
              )}
              {username.length > 0 && !isValidUsername && (
                <p className="text-xs text-destructive">
                  Only letters, numbers, underscores, and dashes allowed
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={!isAvailable || username.length < 3 || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating profile...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}
