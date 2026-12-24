"use client";
import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";
import React, { useEffect, useState } from "react";
import ToggleButton from "./ToggleButton";
import { useTheme } from "next-themes";

export default function DarkmodeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  function darkmodeToggle() {
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <ToggleButton
      defaultEnabled={isDark}
      text="toggle dark mode"
      bgIconLeft={<MoonIcon className="text-white" />}
      bgIconRight={<SunIcon className="text-gray-400" />}
      onClick={darkmodeToggle}
    />
  );
}
