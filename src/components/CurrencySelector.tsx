import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { currency as currency_rates } from "@/api/Index";

type Currency = {
  currency_code: string;
  currency_name: string;
  symbol: string;
  rate_to_inr: number;
  flag?: string;
};

const ALLOWED_CURRENCIES: Record<string, string> = {
  USD: "🇺🇸",
  CAD: "🇨🇦",
  INR: "🇮🇳",
};

export function useCurrency() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [selected, setSelected] = useState<string>(
    localStorage.getItem("vb_currency") || "USD"
  );

  const [usdRate, setUsdRate] = useState<number>(83.5);

  // FETCH CURRENCIES FROM API
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const res = await fetch(currency_rates);
        const json = await res.json();

        if (json.success && json.data) {
          const filtered = (json.data as Currency[])
            .filter((c) => c.currency_code in ALLOWED_CURRENCIES)
            .map((c) => ({
              ...c,
              flag: ALLOWED_CURRENCIES[c.currency_code],
            }));

          setCurrencies(filtered);

          const usd = filtered.find(
            (c) => c.currency_code === "USD"
          );

          if (usd) {
            setUsdRate(Number(usd.rate_to_inr));
          }
        }
      } catch (error) {
        console.error("Currency fetch error:", error);
      }
    };

    fetchCurrencies();
  }, []);

  // LISTEN CURRENCY CHANGE
  useEffect(() => {
    const handler = (e: Event) => {
      const code = (e as CustomEvent).detail;

      if (code) {
        setSelected(code);
      }
    };

    window.addEventListener("currency-change", handler);

    return () => {
      window.removeEventListener("currency-change", handler);
    };
  }, []);

  // CHANGE CURRENCY
  const selectCurrency = (code: string) => {
    setSelected(code);

    localStorage.setItem("vb_currency", code);

    window.dispatchEvent(
      new CustomEvent("currency-change", {
        detail: code,
      })
    );
  };

  // CURRENT SELECTED CURRENCY
  const current =
    currencies.find(
      (c) => c.currency_code === selected
    ) || {
      currency_code: "USD",
      currency_name: "US Dollar",
      symbol: "$",
      rate_to_inr: 83.5,
      flag: "🇺🇸",
    };

  // CONVERT PRICE
  const convert = (amountInUSD: number) => {
    // USD → INR
    const inrAmount = amountInUSD * usdRate;

    // INR SELECTED
    if (current.currency_code === "INR") {
      return Math.round(inrAmount);
    }

    // USD
    if (current.currency_code === "USD") {
      return Math.round(amountInUSD);
    }

    // OTHER CURRENCY
    return Math.round(inrAmount / current.rate_to_inr);
  };

  // FORMAT PRICE
  const formatPrice = (amountInUSD: number) => {
    return `${current.symbol}${convert(amountInUSD).toLocaleString()}`;
  };

  return {
    currencies,
    selected,
    selectCurrency,
    current,
    convert,
    formatPrice,
  };
}

export default function CurrencySelector() {
  const { currencies, selected, selectCurrency } =
    useCurrency();

  const [open, setOpen] = useState(false);

  const current = currencies.find(
    (c) => c.currency_code === selected
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors whitespace-nowrap"
      >
        <span className="text-base leading-none">
          {current?.flag ||
            ALLOWED_CURRENCIES[selected] ||
            "🇮🇳"}
        </span>

        <span className="text-sm">
          {current?.symbol || "₹"}
        </span>

        <span className="hidden sm:inline text-sm">
          {selected}
        </span>

        <ChevronDown className="w-3 h-3 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-full mt-1 w-52 bg-card border border-border rounded-xl shadow-lg z-50 py-1">
            {currencies.map((c) => (
              <button
                type="button"
                key={c.currency_code}
                onClick={() => {
                  selectCurrency(c.currency_code);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 hover:bg-muted transition-colors ${
                  c.currency_code === selected
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground"
                }`}
              >
                <span className="text-lg leading-none">
                  {c.flag}
                </span>

                <span className="flex-1">
                  {c.currency_code}
                </span>

                <span className="text-muted-foreground">
                  {c.symbol}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}