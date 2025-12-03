
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rkknfgzpmsiwdvcridab.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJra25mZ3pwbXNpd2R2Y3JpZGFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMzU0NTQsImV4cCI6MjA3OTkxMTQ1NH0.tWN439NWDfc0CZenaa0Vd8sK2k-YpBcsKks0xjsqdJQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
