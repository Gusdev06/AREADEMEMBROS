import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSessionEmail } from '@/lib/session';
import LessonsView from './lessons-view';

export default async function Page() {
  const email = await getSessionEmail();
  if (!email) redirect('/login');

  const admin = createAdminClient();
  const { data: customer } = await admin
    .from('customers')
    .select('email, product_ids')
    .eq('email', email)
    .maybeSingle();

  if (!customer) redirect('/login');

  return (
    <LessonsView
      userEmail={customer.email}
      purchasedProductIds={customer.product_ids ?? []}
    />
  );
}
