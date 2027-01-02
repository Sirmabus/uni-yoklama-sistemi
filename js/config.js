/**
 * Supabase ve Uygulama Yapılandırma Dosyası
 *
 * Kurulum:
 * 1. Supabase Dashboard -> Project Settings -> API bölümüne gidin.
 * 2. "Project URL" değerini SUPABASE_URL alanına yapıştırın.
 * 3. "anon public" anahtarını SUPABASE_ANON_KEY alanına yapıştırın.
 *
 * Not: "anon" anahtarı tarayıcıda kullanılmak üzere tasarlanmıştır.
 * Veritabanı güvenliği schema.sql içindeki Row Level Security (RLS)
 * politikaları ile sağlanır. "service_role" anahtarını ASLA buraya yazmayın!
 */
window.APP_CONFIG = {
  SUPABASE_URL: 'https://zvwlcafgcstxykksrumt.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_1FAGEYCH5isgxhvTB71_Vg_WWB0eRsv',
  DEFAULT_LANG: 'tr',
  APP_VERSION: '3.1.0'
};

/**
 * Yapılandırma alanlarının gerçek Supabase bilgileriyle güncellenip
 * güncellenmediğini kontrol eder.
 */
window.isSupabaseConfigured = function isSupabaseConfigured() {
  const cfg = window.APP_CONFIG || {};
  const url = (cfg.SUPABASE_URL || '').trim();
  const key = (cfg.SUPABASE_ANON_KEY || '').trim();
  if (!url || !key) return false;
  if (url.includes('YOUR_PROJECT_ID') || key.includes('YOUR_SUPABASE_ANON_KEY')) return false;
  return /^https:\/\/[a-zA-Z0-9-]+\.supabase\.co\/?$/.test(url) || url.startsWith('https://');
};
