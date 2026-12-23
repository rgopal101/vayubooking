import { useState, useEffect } from "react";
import { menus as menu_api } from "@/api/Index";
export type MenuItem = {
  id: string;
  menu_id: string;
  parent_id: string | null;
  label: string;
  url: string;
  target: string;
  sort_order: number;
  icon: string | null;
  source_type: string;
  source_id: string | null;
};

export type MenuWithItems = {
  id: string;
  name: string;
  location: string | null;
  items: MenuItem[];
};

export function useMenus() {
  const [menus, setMenus] = useState<MenuWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
 const fetchMenus = async () => {
  try {
    const res = await fetch(menu_api);
    const json = await res.json();

    setMenus(json.data);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};
    fetchMenus();
  }, []);

  const getMenuByLocation = (location: string) =>
    menus.find((m) => m.location === location) ?? null;

  const getTopItems = (menu: MenuWithItems) =>
    menu.items.filter((i) => !i.parent_id).sort((a, b) => a.sort_order - b.sort_order);

  const getChildren = (menu: MenuWithItems, parentId: string) =>
    menu.items.filter((i) => i.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);

  return { menus, loading, getMenuByLocation, getTopItems, getChildren };
}
