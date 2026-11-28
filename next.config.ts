import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mikjixthqdxlynhxecdr.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_G45L3NkAerlI7c7WmMgqAw_PtZ33qt2",
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || "9294075434:AAEn05Fy1fQay24IyTPLMIW5raVKdJWIiqQ",
  },
};

export default nextConfig;
