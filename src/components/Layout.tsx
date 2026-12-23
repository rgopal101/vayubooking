import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import PopularFlightLinks from "./PopularFlightLinks";
import { useSettings } from "@/hooks/useSettings";
import { useMenus } from "@/hooks/useMenus";
import { useState,useEffect } from "react";
import logo from '../assets/logo.png'
import ScriptLoader from "./ScriptLoader";
import { Plane } from "lucide-react";
export default function Layout() {
  const { settings, loading } = useSettings();
    const { getMenuByLocation, getTopItems, getChildren,  loading: menusLoading, } = useMenus();
    const [logoLoaded, setLogoLoaded] = useState(false);

useEffect(() => {
  if (!settings.site_logo) return;

  const img = new Image();
  img.src = settings.site_logo;
  img.onload = () => setLogoLoaded(true);
}, [settings.site_logo]);

const pageLoading = loading || menusLoading || !logoLoaded;


if (pageLoading) {
  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden bg-gradient-to-br from-sky-100 via-white to-blue-100">
      {/* Background circles */}
      <div className="absolute -top-32 -left-32 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />

      <div className="flex h-full items-center justify-center px-6">
        <div className="w-full max-w-md text-center">

          {/* Logo */}
          <div className="mb-10">
            <img
              src={logo}
              alt="VayuBooking"
              className="mx-auto w-40 drop-shadow-lg"
            />
          </div>
          {/* Plane Animation */}
          <div className="relative mx-auto mb-10 h-12 w-72">
            <div className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 border-t-2 border-dashed border-sky-300"></div>

            <Plane
              className="absolute top-1/2 -translate-y-1/2 text-primary animate-[planeFly_2.5s_linear_infinite]"
              size={32}
            />
          </div>

          {/* Text */}
         

         
          {/* Loading dots */}
          <div className="mt-8 flex justify-center gap-2">
            <span className="h-3 w-3 rounded-full bg-primary animate-bounce"></span>
            <span
              className="h-3 w-3 rounded-full bg-primary animate-bounce"
              style={{ animationDelay: "0.15s" }}
            ></span>
            <span
              className="h-3 w-3 rounded-full bg-primary animate-bounce"
              style={{ animationDelay: "0.3s" }}
            ></span>
          </div>

          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-slate-400">
            Please Wait
          </p>

        </div>
      </div>
    </div>
  );
}
  return (
    <div className="min-h-screen flex flex-col">
      <ScriptLoader
  header={settings.header_script}
  body={settings.body_script}
  footer={settings.footer_script}
/>
      <Header settings={settings}  getMenuByLocation={getMenuByLocation} getTopItems={getTopItems} getChildren={getChildren}/>

      <main className="flex-1">
        <Outlet />
      </main>

      <PopularFlightLinks />

      <Footer settings={settings} loading={loading}/>
    </div>
  );
}