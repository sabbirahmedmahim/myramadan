/*
 * myRamadan Supabase configuration.
 * Add your Supabase Project URL and Publishable (or legacy anon) key below.
 * NEVER put the service_role key in browser code.
 */
(() => {
    "use strict";

    const SUPABASE_URL = "https://fttoahoaarkgxwkjftgi.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__sSUcQkYLpaLnFIKhk1ocQ_MGSK3fCv";


    const configured =
        SUPABASE_URL.startsWith("https://") &&
        !SUPABASE_URL.includes("YOUR_SUPABASE") &&
        SUPABASE_PUBLISHABLE_KEY.length > 20 &&
        !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_SUPABASE");

    if (!window.supabase?.createClient) {
        console.error("Supabase SDK could not be loaded. Check your internet connection.");
        window.myRamadanSupabaseReady = false;
        return;
    }

    if (!configured) {
        console.warn("myRamadan: Add your Supabase URL and Publishable Key in supabase-config.js.");
        window.myRamadanSupabaseReady = false;
        return;
    }

    window.myRamadanSupabase = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        }
    );
    window.myRamadanSupabaseReady = true;
})();
