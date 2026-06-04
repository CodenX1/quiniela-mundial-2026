import { createClient } from "@supabase/supabase-js";

// Las llaves se leen de variables de entorno (ver README-SETUP.md).
// En StackBlitz / Vite: archivo .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.warn("⚠️ Falta configurar VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (ver README-SETUP.md)");
}

export const supabase = createClient(url || "https://placeholder.supabase.co", anon || "placeholder");
