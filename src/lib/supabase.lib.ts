import { createClient } from "@supabase/supabase-js";

import { Database } from "types/supabase-generated.type";

import { isNativeApp } from "./nativeApp.lib";

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
// The native app signs in through the system browser and a deep link, where
// PKCE keeps the returned code useless to any other app that claims the
// scheme.
export const supabase = createClient<Database>(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: { flowType: isNativeApp() ? "pkce" : "implicit" },
  },
);
