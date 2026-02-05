"use client";

import { Save, Loader2, Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface SaveSectionProps {
  isSaving: boolean;
  isValid: boolean;
  showError: boolean;
  message: string | null;
  onSaveClick: () => void;
}

export function SaveSection({
  isSaving,
  isValid,
  showError,
  message,
  onSaveClick,
}: SaveSectionProps) {
  return (
    <div className="p-4 border-t border-border mt-auto">
      <Button
        onClick={onSaveClick}
        disabled={isSaving || !isValid}
        variant={showError ? "destructive" : "default"}
        className={cn("w-full transition-all", showError && "animate-pulse")}
      >
        {isSaving ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" />
            Save Visualization
          </>
        )}
      </Button>
      {message && (
        <p className="text-xs text-center mt-2 text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

interface SaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onTitleChange: (title: string) => void;
  visibility: "public" | "private";
  onVisibilityChange: (visibility: "public" | "private") => void;
  isSaving: boolean;
  onConfirm: () => void;
}

export function SaveDialog({
  open,
  onOpenChange,
  title,
  onTitleChange,
  visibility,
  onVisibilityChange,
  isSaving,
  onConfirm,
}: SaveDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save Visualization</DialogTitle>
          <DialogDescription>
            Give your creation a name and choose who can see it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="My awesome visualization"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Visibility</label>
            <Select
              value={visibility}
              onValueChange={(v) => onVisibilityChange(v as "public" | "private")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span>Public</span>
                  </div>
                </SelectItem>
                <SelectItem value="private">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    <span>Private</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {visibility === "public"
                ? "Anyone can view this visualization"
                : "Only you can view this visualization"}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={!title.trim() || isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ExampleErrorToast() {
  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className="bg-destructive text-destructive-foreground px-6 py-4 rounded-lg shadow-2xl animate-in zoom-in-95 fade-in duration-200">
        <p className="text-lg font-bold text-center">
          HEY! Get your own shape bro. 🎨
        </p>
      </div>
    </div>
  );
}
