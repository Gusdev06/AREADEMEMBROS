import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

type CartpandaLineItem = {
  product_id?: number | string;
  variant_id?: number | string;
};

type CartpandaOrder = {
  id?: number | string;
  email?: string;
  customer_id?: number | string;
  customer?: { email?: string; id?: number | string };
  line_items?: CartpandaLineItem[];
};

type CartpandaPayload = {
  event?: string;
  order?: CartpandaOrder;
};

function asString(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s.length ? s : null;
}

function uniq(arr: (string | null)[]): string[] {
  return Array.from(new Set(arr.filter((x): x is string => Boolean(x))));
}

function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.CARTPANDA_WEBHOOK_TOKEN;
  if (!secret) {
    console.warn('[cartpanda] CARTPANDA_WEBHOOK_TOKEN not set — skipping signature check');
    return true;
  }
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
}

const PAID_EVENTS = new Set(['order.paid', 'order.created', 'order.updated']);

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('signature');

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: 'invalid signature' }, { status: 401 });
  }

  let payload: CartpandaPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  const event = payload.event ?? 'unknown';
  const order = payload.order;
  if (!order) {
    return NextResponse.json({ error: 'missing order' }, { status: 400 });
  }

  if (!PAID_EVENTS.has(event)) {
    return NextResponse.json({ ok: true, ignored: event });
  }

  const email = (order.email ?? order.customer?.email ?? '').toLowerCase().trim();
  if (!email) {
    return NextResponse.json({ error: 'missing email' }, { status: 400 });
  }

  const productIds = uniq((order.line_items ?? []).map((i) => asString(i.product_id)));
  const variantIds = uniq((order.line_items ?? []).map((i) => asString(i.variant_id)));
  const orderId = asString(order.id);
  const cartpandaCustomerId = asString(order.customer_id ?? order.customer?.id);

  const supabase = createAdminClient();

  // Read current row so we can merge arrays. Service role bypasses RLS.
  const { data: existing, error: readErr } = await supabase
    .from('customers')
    .select('product_ids, variant_ids, order_ids, raw_payloads')
    .eq('email', email)
    .maybeSingle();

  if (readErr) {
    console.error('[cartpanda] read error', readErr);
    return NextResponse.json({ error: 'db read failed' }, { status: 500 });
  }

  const mergedProductIds = uniq([...(existing?.product_ids ?? []), ...productIds]);
  const mergedVariantIds = uniq([...(existing?.variant_ids ?? []), ...variantIds]);
  const mergedOrderIds = uniq([...(existing?.order_ids ?? []), orderId]);

  const rawPayloads = Array.isArray(existing?.raw_payloads) ? existing!.raw_payloads : [];
  const trimmedPayloads = [...rawPayloads, { event, order_id: orderId, received_at: new Date().toISOString() }].slice(-20);

  const { error: upsertErr } = await supabase
    .from('customers')
    .upsert(
      {
        email,
        cartpanda_customer_id: cartpandaCustomerId,
        product_ids: mergedProductIds,
        variant_ids: mergedVariantIds,
        order_ids: mergedOrderIds,
        last_event: event,
        raw_payloads: trimmedPayloads,
      },
      { onConflict: 'email' },
    );

  if (upsertErr) {
    console.error('[cartpanda] upsert error', upsertErr);
    return NextResponse.json({ error: 'db write failed' }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    email,
    products: mergedProductIds,
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: 'POST cartpanda payload here' });
}
