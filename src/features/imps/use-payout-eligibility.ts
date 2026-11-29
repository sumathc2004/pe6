'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { qk } from '@/lib/api/query-keys';
import type { PayoutEligibility } from '@/types/imps';

/**
 * Today's payout allowance for the signed-in wallet. Always treated as stale — it changes as
 * collections land and transfers go out — so it reloads on opening the page, on returning to the
 * tab and after anything moves money. The server checks it again when money is actually sent.
 */
export function usePayoutEligibility() {
  return useQuery({
    queryKey: qk.payoutEligibility,
    queryFn: () => api.get<PayoutEligibility>('/api/transfers/eligibility'),
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
