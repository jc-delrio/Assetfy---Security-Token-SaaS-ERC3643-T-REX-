import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ehxwokgjdzjjpgidtjgm.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoeHdva2dqZHpqanBnaWR0amdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NjY5MzEsImV4cCI6MjA4NzU0MjkzMX0.J6yPSelnsIMIw8CGj5MdCNAPKuIsqBpWK9FDhnzs_xE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)