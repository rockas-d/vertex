"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface LogoColorContextType {
  color: string | null;
  setColor: (color: string | null) => void;
}

const LogoColorContext = createContext<LogoColorContextType>({
  color: null,
  setColor: () => {},
});

export function LogoColorProvider({ children }: { children: ReactNode }) {
  const [color, setColor] = useState<string | null>(null);

  return (
    <LogoColorContext.Provider value={{ color, setColor }}>
      {children}
    </LogoColorContext.Provider>
  );
}

export function useLogoColor() {
  return useContext(LogoColorContext);
}
