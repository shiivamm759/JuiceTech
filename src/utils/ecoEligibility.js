import { supabase } from '../services/supabaseClient';

/**
 * Checks whether a customer is currently eligible to claim Eco-Rewards money.
 * Once a customer claims Eco-Rewards into their Wallet (or at checkout),
 * claiming is locked until they place a new order and receive a delivery /
 * glass bottle return refund afterwards.
 */
export async function getEcoClaimStatus(userId) {
  if (!userId) {
    return { isLocked: false, lastClaimAt: null };
  }

  let lastClaimTime = 0;
  let lastUnlockTime = 0;

  try {
    const localClaim = localStorage.getItem(`juicetech_eco_last_claim_${userId}`);
    if (localClaim) {
      lastClaimTime = Math.max(lastClaimTime, Number(localClaim) || 0);
    }
  } catch {}

  if (supabase) {
    try {
      const [txnRes, orderRes] = await Promise.all([
        supabase
          .from('transactions')
          .select('description, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('orders')
          .select('status, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50),
      ]);

      const txns = txnRes.data || [];
      const orders = orderRes.data || [];

      for (const t of txns) {
        const desc = String(t.description || '').toLowerCase();
        const ts = new Date(t.created_at).getTime();
        if (desc.includes('eco-rewards redemption') && ts > lastClaimTime) {
          lastClaimTime = ts;
        }
        if (desc.includes('glass bottle return') && ts > lastUnlockTime) {
          lastUnlockTime = ts;
        }
      }

      for (const o of orders) {
        if (o.status === 'Delivered') {
          const ts = new Date(o.created_at).getTime();
          if (ts > lastUnlockTime) {
            lastUnlockTime = ts;
          }
        }
      }
    } catch {}
  }

  const isLocked = lastClaimTime > 0 && lastUnlockTime <= lastClaimTime;
  return {
    isLocked,
    lastClaimAt: lastClaimTime > 0 ? new Date(lastClaimTime).toISOString() : null,
  };
}

export function markEcoClaimLocally(userId) {
  if (!userId) return;
  try {
    localStorage.setItem(`juicetech_eco_last_claim_${userId}`, String(Date.now()));
  } catch {}
}
