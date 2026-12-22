export const SUPABASE_CONFIG = {
  url: 'https://oheodpvbqgmludyccdah.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9oZW9kcHZicWdtbHVkeWNjZGFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5MTc1NTMsImV4cCI6MjExMzQ5MzU1M30.s9l9qqOikDYQdD0WNrzhQxmuMM1u3bx0a2WY0Act9j8',
  cookieMode: false,
  functionsBaseUrl: ''
};

export function isSupabaseConfigured() {
  return (
    Boolean(SUPABASE_CONFIG.url) &&
    Boolean(SUPABASE_CONFIG.anonKey) &&
    !SUPABASE_CONFIG.url.includes('YOUR-PROJECT-REF') &&
    !SUPABASE_CONFIG.anonKey.includes('YOUR-SUPABASE-ANON')
  );
}

export function getFunctionsUrl(fnName) {
  const base = SUPABASE_CONFIG.functionsBaseUrl
    ? SUPABASE_CONFIG.functionsBaseUrl.replace(/\/+$/, '')
    : SUPABASE_CONFIG.url.replace(/\/+$/, '');
  return `${base}/functions/v1/${fnName}`;
}