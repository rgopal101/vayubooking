import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChevronDown } from "lucide-react";

type Currency = { currency_code: string; currency_name: string; symbol: string; rate_to_inr: number; flag?: string };

const ALLOWED_CURRENCIES: Record<string, string> = {
  USD: "🇺🇸",
  CAD: "🇨🇦",
  INR: "🇮🇳",
};

export function useCurrency() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [selected, setSelected] = useState<string>(localStorage.getItem("vb_currency") || "INR");
  const [usdRate, setUsdRate] = useState<number>(83.5);

  useEffect(() => {
    supabase.from("currency_rates").select("*").eq("is_active", true).then(({ data }) => {
      if (data) {
        const filtered = (data as Currency[])
          .filter(c => c.currency_code in ALLOWED_CURRENCIES)
          .map(c => ({ ...c, flag: ALLOWED_CURRENCIES[c.currency_code] }));
        setCurrencies(filtered);
        const usd = (data as Currency[]).find(c => c.currency_code === "USD");
        if (usd) setUsdRate(usd.rate_to_inr);
      }
    });
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const code = (e as CustomEvent).detail;
      if (code) setSelected(code);
    };
    window.addEventListener("currency-change", handler);
    return () => window.removeEventListener("currency-change", handler);
  }, []);

  const selectCurrency = (code: string) => {
    setSelected(code);
    localStorage.setItem("vb_currency", code);
    window.dispatchEvent(new CustomEvent("currency-change", { detail: code }));
  };

  const current = currencies.find(c => c.currency_code === selected) || { currency_code: "INR", symbol: "₹", rate_to_inr: 1, currency_name: "Indian Rupee" };

  const convert = (amountInINR: number) => {
    // Flight prices come in USD from AI. Convert: USD amount → INR → target currency
    // amountInUSD * usdRate = amount in INR, then / target rate = amount in target currency
    if (current.currency_code === "USD") return amountInINR; // prices are already in USD
    const inrAmount = amountInINR * usdRate;
    if (current.rate_to_inr === 0 || current.rate_to_inr === 1) return Math.round(inrAmount);
    return Math.round(inrAmount / current.rate_to_inr);
  };

  const formatPrice = (amountInUSD: number) => `${current.symbol}${convert(amountInUSD).toLocaleString()}`;

  return { currencies, selected, selectCurrency, current, convert, formatPrice };
}

export default function CurrencySelector() {
  const { currencies, selected, selectCurrency } = useCurrency();
  const [open, setOpen] = useState(false);

  const current = currencies.find(c => c.currency_code === selected);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors whitespace-nowrap"
      >
        <span className="text-base leading-none">{current?.flag || ALLOWED_CURRENCIES[selected] || "🇮🇳"}</span>
        <span className="text-sm">{current?.symbol || "₹"}</span>
        <span className="hidden sm:inline text-sm">{selected}</span>
        <ChevronDown className="w-3 h-3 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-52 bg-card border border-border rounded-xl shadow-lg z-50 py-1">
            {currencies.map(c => (
              <button
                type="button"
                key={c.currency_code}
                onClick={() => { selectCurrency(c.currency_code); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-muted transition-colors ${c.currency_code === selected ? "bg-primary/10 text-primary font-semibold" : "text-foreground"}`}
              >
                <span className="text-lg leading-none">{c.flag}</span>
                <span className="flex-1">{c.currency_code}</span>
                <span className="text-muted-foreground">{c.symbol}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
