"use client";
import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";
import React, { useState } from "react";
import ToggleButton from "./ToggleButton";
import { useTheme } from "next-themes";

// function clearTogglePreference() {
//   let theme = localStorage.getItem("theme");
//   console.log("clearPreference");
//   localStorage.removeItem("theme");
//   if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
//     document.body.classList.add("dark");
//   } else {
//     document.body.classList.remove("dark");
//   }
// }

export default function DarkmodeToggle() {
  const { theme, setTheme } = useTheme();

  const [toggleState, setToggleState] = useState(theme === "dark");

  function darkmodeToggle() {
    console.log("darkmodeToggle");
    if (theme === "light") {
      setTheme("dark");
      setToggleState(true);
    } else {
      setTheme("light");
      setToggleState(false);
    }
  }

  return (
    <>
      <ToggleButton
        defaultEnabled={toggleState}
        text="toggle dark mode"
        bgIconLeft={<MoonIcon className="text-white" />}
        bgIconRight={<SunIcon className="text-gray-400" />}
        onClick={darkmodeToggle}
      />
    </>
  );
}
