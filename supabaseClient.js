import { createClient } from '@supabase/supabase-js';

// Badilisha hizi na taarifa za mradi wako kutoka Supabase Dashboard -> Project Settings -> API
const supabaseUrl = 'https://WEKA-PROJECT-ID-YAKO.supabase.co';
const supabaseAnonKey = 'WEKA-ANON-PUBLIC-KEY-YAKO-HAPA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10, // Inasaidia kusawazisha data (sync) haraka kati ya simu na duka
    },
  },
});
