import { createClient } from '@supabase/supabase-js'

// IMPORTANT: Replace these with your Supabase project credentials
const supabaseUrl = 'https://xirrdprnfsjjdnxkhdfb.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpcnJkcHJuZnNqamRueGtoZGZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNTUyMTUsImV4cCI6MjA5MjkzMTIxNX0.Ue9HYzFuwEE2CUivv62t2nNmD3ByZlE-A6jpYyAwiQc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
