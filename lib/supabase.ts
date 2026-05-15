import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a dummy client or handle missing credentials gracefully during build
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : {
      from: () => ({
        select: () => ({ order: () => Promise.resolve({ data: [], error: { message: 'Configuração do Supabase ausente. Verifique as variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.' } }) }),
        insert: () => ({ select: () => Promise.resolve({ data: [], error: { message: 'Configuração do Supabase ausente.' } }) }),
        update: () => ({ eq: () => ({ select: () => Promise.resolve({ data: [], error: { message: 'Configuração do Supabase ausente.' } }) }) }),
        delete: () => ({ eq: () => Promise.resolve({ error: { message: 'Configuração do Supabase ausente.' } }) }),
      })
    } as any;

if (!supabaseUrl || !supabaseAnonKey) {
  if (process.env.NODE_ENV === 'production') {
    console.warn('Supabase credentials missing in production environment.');
  }
}
