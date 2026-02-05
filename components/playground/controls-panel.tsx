"use client";

export function ControlsPanel() {
  return (
    <div className="hidden lg:block p-4 pt-6 border-t border-border">
      <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 text-center">
        Controls
      </h2>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <kbd className="block px-2 py-1 bg-muted rounded text-xs font-mono mb-1">
            Scroll
          </kbd>
          <span className="text-xs text-muted-foreground">Zoom</span>
        </div>
        <div>
          <kbd className="block px-2 py-1 bg-muted rounded text-xs font-mono mb-1">
            L-Click
          </kbd>
          <span className="text-xs text-muted-foreground">Rotate</span>
        </div>
        <div>
          <kbd className="block px-2 py-1 bg-muted rounded text-xs font-mono mb-1">
            R-Click
          </kbd>
          <span className="text-xs text-muted-foreground">Pan</span>
        </div>
      </div>
    </div>
  );
}
