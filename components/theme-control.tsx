"use client";
import {useTheme} from "next-themes";
import {Select} from "./ui/primitives";

export function ThemeControl() {
  const {theme, setTheme} = useTheme();
  return <label className="theme-control">Appearance
    <Select value={theme ?? "system"} onChange={event => setTheme(event.target.value)}>
      <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </Select>
  </label>;
}
