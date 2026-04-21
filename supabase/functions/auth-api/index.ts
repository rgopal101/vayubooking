import { createClient } from "npm:@supabase/supabase-js@2"
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors"

const supabaseUrl = Deno.env.get("SUPABASE_URL")!
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const url = new URL(req.url)
  const path = url.pathname.split("/").pop()

  try {
    if (req.method !== "POST") {
      return json({ error: "Method not allowed" }, 405)
    }

    const body = await req.json()

    if (path === "signup") {
      return await handleSignup(body)
    } else if (path === "login") {
      return await handleLogin(body)
    } else {
      return json({ error: "Unknown endpoint. Use /signup or /login" }, 404)
    }
  } catch (e) {
    console.error("Auth API error:", e)
    return json({ error: "Internal server error" }, 500)
  }
})

async function handleSignup(body: Record<string, unknown>) {
  const { name, email, password, mobile, referral_code } = body as {
    name?: string; email?: string; password?: string; mobile?: string; referral_code?: string
  }

  if (!email || !password) return json({ error: "email and password are required" }, 400)
  if (!name) return json({ error: "name is required" }, 400)
  if (password.length < 6) return json({ error: "Password must be at least 6 characters" }, 400)

  const adminClient = createClient(supabaseUrl, supabaseServiceKey)

  // Create auth user
  const { data: signupData, error: signupError } = await adminClient.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
    user_metadata: { name: name.trim() },
  })

  if (signupError) return json({ error: signupError.message }, 400)

  const userId = signupData.user.id

  // Update profile with extra fields
  await adminClient.from("profiles").update({
    mobile: mobile || null,
    email: email.trim(),
  }).eq("user_id", userId)

  // Assign customer role
  await adminClient.from("user_roles").insert({ user_id: userId, role: "customer" })

  // Handle referral
  if (referral_code) {
    const { data: referrer } = await adminClient
      .from("profiles")
      .select("id, user_id, wallet_balance, referral_bonus_earned")
      .eq("referral_code", referral_code.trim().toUpperCase())
      .single()

    if (referrer) {
      const { data: settings } = await adminClient.from("referral_settings").select("key, value")
      const settingsMap = Object.fromEntries((settings || []).map((s: any) => [s.key, s.value]))
      const enabled = settingsMap.referral_enabled === "true"

      if (enabled) {
        const referrerBonus = parseFloat(settingsMap.referrer_bonus || "100")
        const refereeBonus = parseFloat(settingsMap.referee_bonus || "50")
        const { data: myProfile } = await adminClient.from("profiles").select("id").eq("user_id", userId).single()

        if (myProfile) {
          await adminClient.from("profiles").update({
            referred_by: referrer.id,
            wallet_balance: refereeBonus,
          }).eq("id", myProfile.id)

          await adminClient.from("profiles").update({
            referral_bonus_earned: (referrer.referral_bonus_earned || 0) + referrerBonus,
            wallet_balance: (referrer.wallet_balance || 0) + referrerBonus,
          }).eq("id", referrer.id)

          await adminClient.from("referral_transactions").insert({
            referrer_id: referrer.id,
            referee_id: myProfile.id,
            referrer_bonus: referrerBonus,
            referee_bonus: refereeBonus,
          })
        }
      }
    }
  }

  // Sign in to get token
  const anonClient = createClient(supabaseUrl, supabaseAnonKey)
  const { data: session, error: loginError } = await anonClient.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (loginError) return json({ error: "Account created but login failed: " + loginError.message }, 500)

  // Get full profile
  const { data: profile } = await adminClient.from("profiles").select("*").eq("user_id", userId).single()
  const { data: roles } = await adminClient.from("user_roles").select("role").eq("user_id", userId)

  return json({
    message: "Account created successfully",
    token: session.session?.access_token,
    refresh_token: session.session?.refresh_token,
    user: {
      ...profile,
      roles: (roles || []).map((r: any) => r.role),
    },
  })
}

async function handleLogin(body: Record<string, unknown>) {
  const { email, password } = body as { email?: string; password?: string }

  if (!email || !password) return json({ error: "email and password are required" }, 400)

  const anonClient = createClient(supabaseUrl, supabaseAnonKey)
  const { data: session, error } = await anonClient.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) return json({ error: "Invalid email or password" }, 401)

  const userId = session.user.id

  const adminClient = createClient(supabaseUrl, supabaseServiceKey)
  const { data: profile } = await adminClient.from("profiles").select("*").eq("user_id", userId).single()
  const { data: roles } = await adminClient.from("user_roles").select("role").eq("user_id", userId)

  return json({
    message: "Login successful",
    token: session.session?.access_token,
    refresh_token: session.session?.refresh_token,
    user: {
      ...profile,
      roles: (roles || []).map((r: any) => r.role),
    },
  })
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}