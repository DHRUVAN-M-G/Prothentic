
"use client"

import * as React from "react"
import { Wand2, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useBackground } from "@/components/background-provider";

export function BackgroundThemeToggle() {
  const { themes, currentTheme, setCurrentTheme } = useBackground();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Wand2 className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle background theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((theme) => (
            <DropdownMenuItem key={theme.name} onClick={() => setCurrentTheme(theme)}>
                <div className="flex items-center justify-between w-full">
                    <span>{theme.name}</span>
                    {currentTheme.name === theme.name && <Check className="h-4 w-4" />}
                </div>
            </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
