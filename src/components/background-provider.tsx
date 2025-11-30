
"use client"

import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import Image from "next/image";

type BackgroundTheme = {
  name: string;
  imageUrl: string;
  imageHint: string;
};

const themes: BackgroundTheme[] = [
  { 
    name: 'Gaming', 
    imageUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=2070&auto=format&fit=crop',
    imageHint: 'colorful gradient' 
  },
  { 
    name: 'Cosmic', 
    imageUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2071&auto=format&fit=crop', 
    imageHint: 'cosmic space' 
  },
  { 
    name: 'Forest', 
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=2070&auto=format&fit=crop',
    imageHint: 'deep forest'
  },
  { 
    name: 'Ocean', 
    imageUrl: 'https://images.unsplash.com/photo-1502657877623-f66bf489d236?q=80&w=2069&auto=format&fit=crop',
    imageHint: 'ocean wave'
  },
];

interface BackgroundContextType {
  themes: BackgroundTheme[];
  currentTheme: BackgroundTheme;
  setCurrentTheme: (theme: BackgroundTheme) => void;
}

const BackgroundContext = createContext<BackgroundContextType | undefined>(undefined);

export const BackgroundProvider = ({ children }: { children: ReactNode }) => {
  const [currentTheme, setCurrentTheme] = useState<BackgroundTheme>(themes[3]);

  const value = useMemo(() => ({
    themes,
    currentTheme,
    setCurrentTheme
  }), [currentTheme]);

  return (
    <BackgroundContext.Provider value={value}>
       <Image
          key={currentTheme.imageUrl} // Add key to force re-render on change
          src={currentTheme.imageUrl}
          alt="Abstract background"
          fill
          className="object-cover fixed inset-0 z-0 transition-opacity duration-1000 ease-in-out"
          data-ai-hint={currentTheme.imageHint}
        />
        <div className="fixed inset-0 bg-black/50 z-0" />
      {children}
    </BackgroundContext.Provider>
  );
};

export const useBackground = (): BackgroundContextType => {
  const context = useContext(BackgroundContext);
  if (context === undefined) {
    throw new Error('useBackground must be used within a BackgroundProvider');
  }
  return context;
};
