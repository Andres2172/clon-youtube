import { createClient } from "@supabase/supabase-js";

// Cliente server-side - solo se usa en rutas API y server actions
export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bsfbltlokhtbqzsrxsue.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzZmJsdGxva2h0YnF6c3J4c3VlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mzk5NjY2NCwiZXhwIjoyMDc5NTcyNjY0fQ.Ea3b1xNnd3vk6fuzrBQ9fn-f4MqyBiPuhjfEE9wSGT8",
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
