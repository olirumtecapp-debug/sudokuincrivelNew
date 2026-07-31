import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from "@/game/storage";

interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  ready: boolean;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  update: () => {},
  ready: false,
});

const FONT_SCALE: Record<Settings["fontScale"], string> = {
  pequeno: "0.88",
  normal: "1",
  grande: "1.18",
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.remove("dark", "contraste");
    if (settings.theme === "escuro") root.classList.add("dark");
    if (settings.theme === "contraste") root.classList.add("contraste");
    root.style.setProperty("--cell-font-scale", FONT_SCALE[settings.fontScale]);
  }, [settings.theme, settings.fontScale, ready]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update, ready }), [settings, update, ready]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
