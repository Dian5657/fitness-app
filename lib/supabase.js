import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://otygwmwdwgsbgsmmlhyb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_UhsdFj7oZRzIEnlZA6Krzw_VgUrJYJp";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
