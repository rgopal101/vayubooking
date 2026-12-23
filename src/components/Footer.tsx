import { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube, Linkedin, MessageCircle, Plus, Minus, CreditCard, type LucideIcon,Star } from "lucide-react";
import { useMenus } from "@/hooks/useMenus";
import { getIconForUrl } from "@/lib/icons";

const defaultQuickLinks = [
  { label: "Flights", href: "/flights" },
  { label: "Holidays", href: "/holidays" },
  { label: "Hotels", href: "/hotels" },
  { label: "Visa Services", href: "/visa" },
];

const defaultSupportLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Refund Policy", href: "/refund-policy" },
];

const defaultImportantLinks = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Blogs", href: "/blogs" },
  { label: "Offers", href: "/offers" },
  { label: "Customer Login", href: "/customer/login" },
  { label: "Create Account", href: "/customer/signup" },
];

type FooterLink = { label: string; href: string; target: string; icon?: ReturnType<typeof getIconForUrl> };

function buildLinks(
  menu: ReturnType<ReturnType<typeof useMenus>["getMenuByLocation"]>,
  getTopItems: any,
  defaults: { label: string; href: string }[],
  withIcon = false
): FooterLink[] {
  if (menu) {
    return getTopItems(menu).map((item: any) => ({
      label: item.label,
      href: item.url,
      target: item.target,
      ...(withIcon ? { icon: getIconForUrl(item.url, item.icon) } : {}),
    }));
  }
  return defaults.map((l) => ({
    ...l,
    target: "_self",
    ...(withIcon ? { icon: getIconForUrl(l.href) } : {}),
  }));
}

const SOCIAL_CONFIG: { key: string; icon: LucideIcon; label: string }[] = [
  { key: "social_facebook", icon: Facebook, label: "Facebook" },
  { key: "social_instagram", icon: Instagram, label: "Instagram" },
  { key: "social_twitter", icon: Twitter, label: "Twitter" },
  { key: "social_linkedin", icon: Linkedin, label: "LinkedIn" },
  { key: "social_youtube", icon: Youtube, label: "YouTube" },
  { key: "social_whatsapp", icon: MessageCircle, label: "WhatsApp" },
  { key: "social_trustpilot", icon: Star, label: "Trustpilot" },
];

function parseAddresses(
  raw: string,
  fallback: string
): { label: string; address: string; map_url: string }[] {
  let addresses: {
    label: string;
    address: string;
    map_url: string;
  }[] = [];

  try {
    const parsed = JSON.parse(raw);
    // ✅ If array
    if (Array.isArray(parsed)) {
      addresses = parsed
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            item.address &&
            item.address.trim() !== ""
        )
        .map((item) => ({
          label: item.label || "Office",
          address: item.address,
          map_url: item.map_url || "",
        }));
    }

    // ✅ If single object
    else if (
      parsed &&
      typeof parsed === "object" &&
      parsed.address
    ) {
      addresses = [
        {
          label: parsed.label || "Office",
          address: parsed.address,
          map_url: parsed.map_url || "",
        },
      ];
    }
  } catch (err) {
    console.error("Address parse error:", err);
  }

  // ✅ Add fallback only if not already exists
  if (
    fallback &&
    fallback.trim() !== "" &&
    !addresses.some((a) => a.address === fallback)
  ) 

  console.log("PARSED ADDRESSES:", addresses);

  return addresses;
}


function FooterLinkColumn({ title, links, colSpan = "lg:col-span-2" }: { title: string; links: FooterLink[]; colSpan?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={colSpan}>
      {/* Desktop: always visible */}
      <div className="hidden md:block">
        <h4 className="font-display font-bold text-white text-[15px] mb-5 relative inline-block">
          {title}
          <span className="absolute -bottom-1.5 left-0 w-8 h-0.5 bg-accent rounded-full" />
        </h4>
        <ul className="space-y-3">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.href + link.label}>
                <Link to={link.href} target={link.target === "_blank" ? "_blank" : undefined} className="group text-sm text-white/65 hover:text-white transition-all duration-200 flex items-center gap-2.5">
                  {Icon ? <Icon className="w-4 h-4 text-white/40 group-hover:text-accent transition-colors" /> : <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-accent transition-colors" />}
                  <span className="group-hover:translate-x-0.5 transition-transform duration-200">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {/* Mobile: collapsible */}
      <div className="md:hidden border-b border-white/10">
        <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-4">
          <h4 className="font-display font-bold text-white text-[15px] relative inline-block">
            {title}
            <span className="absolute -bottom-1.5 left-0 w-8 h-0.5 bg-accent rounded-full" />
          </h4>
          {open ? <Minus className="w-5 h-5 text-white/60" /> : <Plus className="w-5 h-5 text-white/60" />}
        </button>
        <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-96 pb-4" : "max-h-0"}`}>
          <ul className="space-y-3">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.href + link.label}>
                  <Link to={link.href} target={link.target === "_blank" ? "_blank" : undefined} className="group text-sm text-white/65 hover:text-white transition-all duration-200 flex items-center gap-2.5">
                    {Icon ? <Icon className="w-4 h-4 text-white/40 group-hover:text-accent transition-colors" /> : <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-accent transition-colors" />}
                    <span className="group-hover:translate-x-0.5 transition-transform duration-200">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Footer({settings,loading}) {
  const { getMenuByLocation, getTopItems } = useMenus();
  const contactPhone = settings.contact_phone || "+91 12345 67890";
  const contactEmail = settings.contact_email || "info@vayubooking.com";
  const site_logo = settings.site_logo ;
  const fallbackAddress = settings.contact_address || "123, Travel Tower, Connaught Place, New Delhi - 110001, India";
const addresses = parseAddresses(
  settings.addresses_json || "[]",
  settings.contact_address || ""
);
  

  const socialLinks = SOCIAL_CONFIG.filter(
    (s) => settings[s.key + "_enabled"] !== "false" && settings[s.key]
  ).map((s) => ({ icon: s.icon, href: settings[s.key], label: s.label }));
 console.log("socialLinks",socialLinks);
  const quickLinks = buildLinks(getMenuByLocation("footer"), getTopItems, defaultQuickLinks, true);
  const supportLinks = buildLinks(getMenuByLocation("footer_support"), getTopItems, defaultSupportLinks,true);
  const importantLinks = buildLinks(getMenuByLocation("footer_important"), getTopItems, defaultImportantLinks,true);

  return (
    <footer className="relative bg-primary text-primary-foreground overflow-hidden">
      {/* Top accent bar */}


      <div className="h-1 bg-gradient-to-r from-accent via-primary-foreground/20 to-accent" />

      {/* Main footer */}
      <div className="container-site pt-14 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10">

          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block mb-5">
              <div className="bg-white rounded-2xl px-4 py-2.5 inline-flex items-center shadow-lg shadow-black/10">
                <img src={site_logo} alt="Vayubooking" className="h-10 w-auto object-contain" />
              </div>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-xs">
              Your trusted travel partner for flights, holidays, hotels, and visa services.
              Making dreams a reality since 2022.
            </p>

            {/* Contact Info under logo */}
            <ul className="space-y-3">
              {addresses.map((addr, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-white/60" />
                  </div>
                  <div>
                    {addr.label && <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold block mb-0.5">{addr.label}</span>}
                    {addr.map_url ? (
                      <a href={addr.map_url} target="_blank" rel="noopener noreferrer" className="text-sm text-white/65 hover:text-white transition-colors leading-relaxed">
                        {addr.address}
                      </a>
                    ) : (
                      <span className="text-sm text-white/65 leading-relaxed">{addr.address}</span>
                    )}
                  </div>
                </li>
              ))}
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-white/60" />
                </div>
                <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="text-sm text-white/65 hover:text-white transition-colors">
                  {contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-white/60" />
                </div>
                <a href={`mailto:${contactEmail}`} className="text-sm text-white/65 hover:text-white transition-colors">
                  {contactEmail}
                </a>
              </li>
            </ul>
          </div>

          {/* Link Columns - collapsible on mobile */}
          <FooterLinkColumn title="Quick Links" links={quickLinks} />
          <FooterLinkColumn title="Support" links={supportLinks} colSpan="lg:col-span-3" />
          <FooterLinkColumn title="Important Links" links={importantLinks} colSpan="lg:col-span-3" />
        </div>
      </div>

      {/* IATA + Social Row */}
      <div className="border-t border-white/10">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* IATA Badge left */}
          {settings.iata_code ? (
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                <span className="text-xs font-black text-white">✈</span>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">IATA Accredited</p>
                {settings.iata_url ? (
                  <a href={settings.iata_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-white hover:underline">
                    License No: {settings.iata_code}
                  </a>
                ) : (
                  <p className="text-xs font-bold text-white">License No: {settings.iata_code}</p>
                )}
              </div>
            </div>
          ) : <div />}

          {/* Social Icons right */}
          <div className="flex items-center gap-2.5">
            {socialLinks.map(({ icon: Icon, href, label }, i) => (
              <a
                key={i}
                href={href}
                aria-label={label}
                className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/70 hover:text-white hover:bg-white/25 hover:scale-110 transition-all duration-200"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
 
  
          </div>
        </div>
      </div>

      {/* Payment Methods & Currencies */}
      <div className="border-t border-white/10">
        <div className="container-site py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-semibold mr-1">We Accept</span>
              {[
                { name: "Visa", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#1A1F71"/><path d="M19.5 21h-3l1.9-10h3l-1.9 10zm13.1-9.7c-.6-.2-1.5-.5-2.7-.5-3 0-5.1 1.5-5.1 3.7 0 1.6 1.5 2.5 2.7 3.1 1.2.5 1.6.9 1.6 1.4 0 .8-.9 1.1-1.8 1.1-1.2 0-1.8-.2-2.8-.6l-.4-.2-.4 2.5c.7.3 2 .6 3.3.6 3.2 0 5.2-1.5 5.2-3.8 0-1.3-.8-2.2-2.5-3-1-.5-1.7-.9-1.7-1.4 0-.5.5-1 1.7-1 1 0 1.7.2 2.2.4l.3.1.4-2.4zM37.6 11H35c-.8 0-1.4.2-1.7 1l-4.9 9h3.5l.7-1.9h4.2l.4 1.9H40l-2.4-10zm-4 6.5l1.3-3.5.4-1.1.2 1.1.8 3.5h-2.7zM16.4 11l-2.8 6.8-.3-1.5c-.5-1.7-2.1-3.6-3.9-4.5l2.7 9.2h3.2L19.7 11h-3.3z" fill="#fff"/><path d="M11.5 11H6.6l-.1.3c3.8.9 6.3 3.2 7.3 5.9l-1.1-5.2c-.2-.8-.7-1-1.2-1z" fill="#F7B600"/></svg>
                )},
                { name: "Mastercard", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#252525"/><circle cx="19" cy="16" r="8" fill="#EB001B"/><circle cx="29" cy="16" r="8" fill="#F79E1B"/><path d="M24 9.8a8 8 0 0 1 0 12.4 8 8 0 0 1 0-12.4z" fill="#FF5F00"/></svg>
                )},
                { name: "Amex", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#006FCF"/><text x="24" y="18" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" fontFamily="Arial">AMEX</text></svg>
                )},
                { name: "Discover", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#fff"/><rect x=".5" y=".5" width="47" height="31" rx="3.5" stroke="#E5E7EB"/><circle cx="28" cy="16" r="7" fill="#FF6000"/><text x="16" y="18" textAnchor="middle" fill="#333" fontSize="6" fontWeight="bold" fontFamily="Arial">DISC</text></svg>
                )},
                { name: "Zelle", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#6D1ED4"/><text x="24" y="19" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="Arial">Z</text></svg>
                )},
                { name: "Interac", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#FFCB05"/><text x="24" y="18" textAnchor="middle" fill="#1A1A1A" fontSize="7" fontWeight="bold" fontFamily="Arial">Interac</text></svg>
                )},
                { name: "Wire Transfer", icon: (
                  <svg viewBox="0 0 48 32" className="w-full h-full"><rect width="48" height="32" rx="4" fill="#374151"/><path d="M14 22V14l10-4 10 4v8" stroke="#fff" strokeWidth="1.5" fill="none"/><rect x="17" y="14" width="3" height="8" rx=".5" fill="#fff" opacity=".7"/><rect x="22.5" y="14" width="3" height="8" rx=".5" fill="#fff" opacity=".7"/><rect x="28" y="14" width="3" height="8" rx=".5" fill="#fff" opacity=".7"/><rect x="12" y="22" width="24" height="2" rx=".5" fill="#fff" opacity=".5"/></svg>
                )},
              ].map((pm) => (
                <div
                  key={pm.name}
                  title={pm.name}
                  className="inline-flex items-center justify-center rounded-md opacity-75 hover:opacity-100 hover:scale-110 transition-all duration-200 cursor-default w-[46px] h-[30px] overflow-hidden"
                >
                  {pm.icon}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-semibold mr-1">Currencies</span>
              {["USD", "CAD", "INR"].map((cur) => (
                <span
                  key={cur}
                  className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-white/10 border border-white/15 text-white/70 text-[10px] font-bold tracking-wide hover:text-white hover:bg-white/20 transition-all duration-200 cursor-default"
                >
                  {cur}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10">
      <div className="container-site py-4 text-center">
          <p className="text-xs text-white/45">
            {settings.footer_copyright || `© ${new Date().getFullYear()} Vayubooking Pvt. Ltd. All rights reserved. Operated by Sky Fly World | IATA Accredited Agency`}
          </p>
        </div>
      </div>
    </footer>
  );
}
