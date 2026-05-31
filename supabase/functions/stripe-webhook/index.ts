import Stripe from 'https://esm.sh/stripe@14?target=denonext'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-11-20',
})
const cryptoProvider = Stripe.createSubtleCryptoProvider()

async function findOrgBySubscription(
  supabase: ReturnType<typeof createClient>,
  subscriptionId: string,
): Promise<string | null> {
  const { data: orgs } = await supabase
    .from('organizations')
    .select('id, settings')
  const org = (orgs ?? []).find((o) => {
    const s = o.settings as Record<string, unknown> | null
    return s?.stripe_subscription_id === subscriptionId
  })
  return org?.id ?? null
}

Deno.serve(async (req) => {
  const signature = req.headers.get('Stripe-Signature')
  if (!signature) {
    return new Response('Missing Stripe-Signature header', { status: 400 })
  }

  const body = await req.text()

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
      undefined,
      cryptoProvider,
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message)
    return new Response(err.message, { status: 400 })
  }

  // Service-role client to bypass RLS
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const orgId = session.metadata?.org_id
      if (!orgId) break

      await supabase.rpc('update_org_settings', {
        p_org_id: orgId,
        p_patch: {
          premium_unlocked: true,
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
        },
      })
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      const orgId = await findOrgBySubscription(supabase, subscription.id)
      if (orgId) {
        await supabase.rpc('update_org_settings', {
          p_org_id: orgId,
          p_patch: { premium_unlocked: false, stripe_subscription_id: null },
        })
      }
      break
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      const isActive = subscription.status === 'active'
      const orgId = await findOrgBySubscription(supabase, subscription.id)
      if (orgId) {
        await supabase.rpc('update_org_settings', {
          p_org_id: orgId,
          p_patch: { premium_unlocked: isActive },
        })
      }
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      console.warn('Payment failed for subscription:', invoice.subscription)
      break
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
