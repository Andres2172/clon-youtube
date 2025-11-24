import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://bsfbltlokhtbqzsrxsue.supabase.co";
const supabaseAnonKey ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzZmJsdGxva2h0YnF6c3J4c3VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5OTY2NjQsImV4cCI6MjA3OTU3MjY2NH0.kNcIOyAdp4vnvEUcKNKBbaUh-9IhOSQVdoEdkSXr2D4";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
