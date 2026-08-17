"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, X, Loader2, ArrowLeft, AlertTriangle, Camera } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/components/auth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const { user, profile, isLoading, refreshProfile } = useAuth();
  const supabase = createClient();

  // Drafts start empty and fall back to the loaded profile, so the fields track
  // the profile without an effect syncing state on every refresh.
  const [usernameDraft, setUsernameDraft] = useState<string | null>(null);
  const [bioDraft, setBioDraft] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [availability, setAvailability] = useState<{
    username: string;
    available: boolean;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isSavingBio, setIsSavingBio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const username = usernameDraft ?? profile?.username ?? "";
  const setUsername = setUsernameDraft;
  const bio = bioDraft ?? profile?.bio ?? "";
  const setBio = setBioDraft;

  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const fullName = user?.user_metadata?.full_name || user?.user_metadata?.name || "";
  const email = user?.email || "";
  
  // Determine auth provider from app_metadata or identity
  const getAuthProvider = () => {
    const provider = user?.app_metadata?.provider || user?.identities?.[0]?.provider;
    switch (provider) {
      case "github": return "GitHub";
      case "google": return "Google";
      case "azure": return "Microsoft";
      case "apple": return "Apple";
      case "phone": return "Phone";
      default: return provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "Email";
    }
  };
  const authProvider = getAuthProvider();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  const shouldCheckUsername =
    username.length >= 3 && username !== profile?.username;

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

  const handleSaveUsername = async () => {
    if (!user || username.length < 3) return;
    if (username === profile?.username) {
      setSuccess("Username unchanged");
      return;
    }
    if (!isAvailable) return;

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase
      .from("profiles")
      .update({ username: username.toLowerCase() })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Username updated successfully");
      await refreshProfile();
    }
    setIsSaving(false);
  };

  const isValidUsername = /^[a-zA-Z0-9_-]+$/.test(username);
  const hasChanges = username !== profile?.username;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Image must be less than 2MB");
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarError(null);

    const fileExt = file.name.split(".").pop();
    const filePath = `${user.id}/avatar.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setAvatarError(uploadError.message);
      setIsUploadingAvatar(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const timestampedUrl = `${publicUrl}?t=${Date.now()}`;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: timestampedUrl })
      .eq("id", user.id);

    if (updateError) {
      setAvatarError(updateError.message);
    } else {
      await refreshProfile();
      setSuccess("Profile picture updated");
    }

    setIsUploadingAvatar(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveBio = async () => {
    if (!user) return;
    if (bio === (profile?.bio || "")) return;

    setIsSavingBio(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase
      .from("profiles")
      .update({ bio: bio || null })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Bio updated");
      await refreshProfile();
    }
    setIsSavingBio(false);
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    setDeleteError(null);

    const { error } = await supabase.rpc("delete_user");

    if (error) {
      setDeleteError(error.message);
      setIsDeleting(false);
      return;
    }

    await supabase.auth.signOut();
    router.push("/");
  };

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
      <main className="min-h-screen pt-16">
        <div className="container-full section-padding max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          <h1 className="text-3xl font-black tracking-tight mb-8">
            Account Settings
          </h1>

          <div className="space-y-8">
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold mb-4">Profile</h2>
              
              <div className="flex items-start gap-6 mb-6">
                <div className="relative group">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="relative rounded-full overflow-hidden border-2 border-border hover:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                  >
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Profile"
                        width={80}
                        height={80}
                        className="rounded-full"
                        unoptimized
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-2xl font-bold">
                        {fullName?.[0]?.toUpperCase() || username?.[0]?.toUpperCase() || "?"}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {isUploadingAvatar ? (
                        <Loader2 className="h-6 w-6 text-white animate-spin" />
                      ) : (
                        <Camera className="h-6 w-6 text-white" />
                      )}
                    </div>
                  </button>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">Profile picture</p>
                  <p className="text-xs text-muted-foreground">
                    Click to upload a new picture. Max 2MB.
                  </p>
                  {avatarError && (
                    <p className="text-xs text-destructive mt-1">{avatarError}</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Username</label>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                        placeholder="username"
                        className={cn(
                          "pr-10 lowercase",
                          hasChanges && username.length >= 3 && isAvailable === true && "border-green-500",
                          hasChanges && username.length >= 3 && isAvailable === false && "border-destructive"
                        )}
                        maxLength={20}
                        autoComplete="off"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isChecking && (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                        {!isChecking && hasChanges && username.length >= 3 && isAvailable === true && (
                          <Check className="h-4 w-4 text-green-500" />
                        )}
                        {!isChecking && hasChanges && username.length >= 3 && isAvailable === false && (
                          <X className="h-4 w-4 text-destructive" />
                        )}
                      </div>
                    </div>
                    <Button
                      onClick={handleSaveUsername}
                      disabled={!hasChanges || !isAvailable || username.length < 3 || isSaving}
                    >
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    3-20 characters. Letters, numbers, underscores, and dashes only.
                  </p>
                  {hasChanges && username.length >= 3 && isAvailable === false && (
                    <p className="text-xs text-destructive mt-1">
                      This username is already taken
                    </p>
                  )}
                  {username.length > 0 && !isValidUsername && (
                    <p className="text-xs text-destructive mt-1">
                      Only letters, numbers, underscores, and dashes allowed
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">About</label>
                  <div className="flex flex-col gap-3">
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value.slice(0, 500))}
                      placeholder="Tell us about yourself..."
                      rows={4}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                    />
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        {bio.length}/500 characters
                      </p>
                      <Button
                        onClick={handleSaveBio}
                        disabled={bio === (profile?.bio || "") || isSavingBio}
                        size="sm"
                      >
                        {isSavingBio ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              {success && (
                <div className="mt-4 rounded-md bg-green-500/10 border border-green-500/20 px-4 py-3 text-sm text-green-500">
                  {success}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold mb-4">Account Details</h2>
              
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Signed in with</span>
                  {authProvider === "GitHub" && (
                    <svg className="h-5 w-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  )}
                  {authProvider === "Google" && (
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                  )}
                  {authProvider === "Microsoft" && (
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path fill="#f25022" d="M1 1h10v10H1z" />
                      <path fill="#00a4ef" d="M1 13h10v10H1z" />
                      <path fill="#7fba00" d="M13 1h10v10H13z" />
                      <path fill="#ffb900" d="M13 13h10v10H13z" />
                    </svg>
                  )}
                  {authProvider === "Apple" && (
                    <svg className="h-5 w-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                    </svg>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <Input
                    type="email"
                    value={email}
                    disabled
                    className="bg-muted"
                  />
                </div>

                {fullName && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Name</label>
                    <Input
                      type="text"
                      value={fullName}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  Account details are managed by your sign-in provider and cannot be changed here.
                </p>
              </div>
            </section>

            <section className="rounded-xl border border-destructive/50 bg-card p-6">
              <h2 className="text-lg font-semibold mb-2 text-destructive">Danger Zone</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Once you delete your account, there is no going back. All your visualizations will be permanently deleted.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isDeleting}>
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Delete Account"
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Delete Account
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete your account and remove all your data including visualizations.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete Account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {deleteError && (
                <div className="mt-4 rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                  {deleteError}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
