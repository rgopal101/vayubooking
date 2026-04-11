import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { from_iata, to_iata, departure_date, cabin_class, adults, children, infants } = await req.json();

    if (!from_iata || !to_iata) {
      return new Response(JSON.stringify({ error: "Missing from_iata or to_iata" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "ai_unavailable", message: "Flight search is temporarily unavailable." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const totalPax = (adults || 1) + (children || 0) + (infants || 0);
    const cabinLabel = cabin_class || "Economy";
    const dateLabel = departure_date || "flexible date";

    const systemPrompt = `You are a flight search engine API. Generate realistic flight search results as JSON.
Rules:
- Return 10-15 flights as a JSON array
- Use REAL airline names and IATA codes that actually fly the route (e.g. Air India=AI, IndiGo=6E, Emirates=EK, etc.)
- Flight numbers must follow real format: airline IATA code + 3-4 digit number (e.g. AI-202, 6E-5431)
- Duration must be realistic based on the actual distance between ${from_iata} and ${to_iata}
- Prices in USD, realistic for ${cabinLabel} class. LCC airlines should be 20-30% cheaper. Premium airlines 30-50% more expensive.
- Mix of non-stop and 1-stop flights. For short routes (<2000km), prefer 80% non-stop. For long routes, include more 1-stop options.
- Departure times spread across the day (6 AM to 11 PM)
- For 1-stop flights, use realistic connecting airports (like DXB, DOH, SIN, IST, DEL, BOM, FRA, LHR)
- Include seat scarcity for ~30% of flights (1-8 seats left)
- Aircraft types must match what the airline actually operates
- Baggage: LCC = 7kg cabin + 15-20kg checkin; Full-service = 7kg cabin + 23-30kg checkin; Premium = 10kg cabin + 30-40kg checkin
- About 40% of full-service flights should be refundable, only ~20% of LCC

Return ONLY a valid JSON array (no markdown, no explanation). Each flight object must have exactly these fields:
{
  "airline": string,
  "airline_code": string (2-letter IATA),
  "airline_type": "lcc" | "full" | "premium",
  "flight_number": string,
  "departure_time": "HH:MM" (24h format),
  "arrival_time": "HH:MM" (24h format),
  "next_day_arrival": boolean,
  "duration": "Xh Ym" format,
  "duration_minutes": number,
  "stops": 0 or 1,
  "stop_airport": string|null (IATA code),
  "stop_city": string|null,
  "layover_duration": string|null ("Xh Ym"),
  "price": number (USD, per person),
  "refundable": boolean,
  "cabin_baggage": string,
  "checkin_baggage": string,
  "aircraft": string,
  "seats_left": number|null
}`;

    const userPrompt = `Generate flight results from ${from_iata} to ${to_iata} on ${dateLabel} for ${totalPax} passenger(s) in ${cabinLabel} class. Return ONLY a JSON array.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
      }),
    });

    if (!aiResponse.ok) {
      const status = aiResponse.status;
      const errorText = await aiResponse.text();
      console.error(`AI gateway error [${status}]:`, errorText);

      if (status === 429) {
        return new Response(JSON.stringify({ error: "rate_limited", message: "Too many requests. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "credits_exhausted", message: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ error: "ai_unavailable", message: "Flight search is temporarily unavailable." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const rawContent = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from AI response (handle markdown code blocks)
    let cleanJson = rawContent.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
    }

    let flights: any[];
    try {
      flights = JSON.parse(cleanJson);
    } catch {
      console.error("Failed to parse AI response. Raw:", rawContent.substring(0, 500));
      return new Response(JSON.stringify({ error: "ai_unavailable", message: "Flight search is temporarily unavailable." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!Array.isArray(flights) || flights.length === 0) {
      console.error("AI returned empty/invalid array");
      return new Response(JSON.stringify({ error: "ai_unavailable", message: "Flight search is temporarily unavailable." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Add IDs and compute tags
    const processedFlights = flights.map((f: any, i: number) => ({
      id: `fl-${Date.now()}-${i}`,
      airline: f.airline || "Unknown",
      airline_code: f.airline_code || "XX",
      airline_type: f.airline_type || "full",
      flight_number: f.flight_number || `XX-${100 + i}`,
      departure_time: f.departure_time || "08:00",
      arrival_time: f.arrival_time || "12:00",
      next_day_arrival: f.next_day_arrival || false,
      duration: f.duration || "4h 0m",
      duration_minutes: f.duration_minutes || 240,
      stops: f.stops ?? 0,
      stop_airport: f.stop_airport || null,
      stop_city: f.stop_city || null,
      layover_duration: f.layover_duration || null,
      price: typeof f.price === "number" ? f.price : 200,
      refundable: f.refundable ?? false,
      cabin_baggage: f.cabin_baggage || "7 kg",
      checkin_baggage: f.checkin_baggage || "23 kg",
      aircraft: f.aircraft || "Boeing 737-800",
      seats_left: f.seats_left ?? null,
      tags: [] as string[],
    }));

    // Sort by price
    processedFlights.sort((a: any, b: any) => a.price - b.price);

    // Add tags
    if (processedFlights.length > 0) {
      const cheapestId = processedFlights[0].id;
      const fastestId = [...processedFlights].sort((a: any, b: any) => a.duration_minutes - b.duration_minutes)[0].id;
      const bestId = [...processedFlights].sort((a: any, b: any) => {
        const score = (f: any) => f.price * 0.4 + f.duration_minutes * 5 * 0.3 + f.stops * 5000 * 0.3;
        return score(a) - score(b);
      })[0].id;

      processedFlights.forEach((f: any) => {
        if (f.id === cheapestId) f.tags.push("Cheapest");
        if (f.id === fastestId) f.tags.push("Fastest");
        if (f.id === bestId) f.tags.push("Best");
      });
    }

    return new Response(JSON.stringify({ flights: processedFlights, count: processedFlights.length, source: "ai" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("generate-flights error:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
