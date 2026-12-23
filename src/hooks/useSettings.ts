import { useState, useEffect, useCallback } from "react";
import {site_setting} from '@/api/Index'
import { toast } from "sonner";
type SettingsMap = Record<string, string>;

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);

 const fetchSettings = useCallback(async () => {
  try {
    const res = await fetch(site_setting,{ cache: "no-store",});
    const json = await res.json();

    const map: Record<string, string> = {};

    json.data?.forEach((row: { key: string; value: string | null }) => {
      map[row.key] = row.value ?? "";
    });

    setSettings(map);

  } catch (error) {
    console.error("Error fetching settings:", error);
    toast.error("Failed to load settings");
  } finally {
    setLoading(false);
  }
}, []);



  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSetting = async (key: string, value: string) => {
    try {
      const res = await fetch(site_setting, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key, value }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setSettings((prev) => ({ ...prev, [key]: value }));
      toast.success("Saved successfully");
      return true;
    } catch (error) {
      toast.error(`Failed to save ${key}`);
      return false;
    }
  };


  const saveMultiple = async (entries: Record<string, string>) => {
    try {
      const res = await fetch(`${site_setting}/bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(entries),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setSettings((prev) => ({ ...prev, ...entries }));
      toast.success("Settings saved successfully");
      return true;
    } catch (error) {
      toast.error("Failed to save settings");
      return false;
    }
  };

  return { settings, loading, saveSetting, saveMultiple, refetch: fetchSettings };
}
