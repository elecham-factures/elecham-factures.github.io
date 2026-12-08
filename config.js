// =====================================================================
//  Configuration de la connexion en ligne (Supabase)
//  Supabase → Project Settings → API (ou « API Keys ») :
//    - supabaseUrl     : « Project URL »          ex. https://abcdefgh.supabase.co
//    - supabaseAnonKey : clé « anon public » (ou « publishable »)
//  Cette clé est faite pour être publique : les données sont protégées
//  par la connexion (règles de sécurité dans supabase.sql).
//  Laisser tel quel = mode local (données dans le navigateur uniquement).
// =====================================================================
window.APP_CONFIG = {
  supabaseUrl: 'https://qtlxhfyzceancwteiejw.supabase.co',
  supabaseAnonKey: 'sb_publishable_qZbyiLcP8CZd9ePIQcm7mw_YfmWTtfK',
};
