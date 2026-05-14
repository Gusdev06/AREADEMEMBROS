'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { setSessionCookie, clearSessionCookie } from '@/lib/session';

export type AuthState = { error?: string; info?: string };

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!email) return { error: 'Ingresa tu email.' };

  const admin = createAdminClient();
  const { data: customer, error } = await admin
    .from('customers')
    .select('email')
    .eq('email', email)
    .maybeSingle();

  if (error) {
    console.error('[auth] customer lookup error', error);
    return { error: 'Error al verificar tu compra. Intenta de nuevo.' };
  }

  if (!customer) {
    return {
      error:
        'No encontramos una compra con este email. Usa el mismo email del checkout.',
    };
  }

  await setSessionCookie(email);
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signOut() {
  await clearSessionCookie();
  revalidatePath('/', 'layout');
  redirect('/login');
}
