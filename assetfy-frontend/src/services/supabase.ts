import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ywsdzpovjdnvbgysbmuq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3c2R6cG92amRudmJneXNibXVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTk1ODksImV4cCI6MjA4OTgzNTU4OX0.PPDRDDniKICCeJAha_bzZbmNhPzsOy9n_7cVBOALl0I'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)