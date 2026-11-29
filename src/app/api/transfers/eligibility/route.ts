import { ownWallet, userRoute } from '@/server/http/route';
import { payoutEligibility } from '@/server/services/imps.service';

/** Today's remaining payout amount for the signed-in user's wallet. */
export const GET = userRoute(async ({ user }) => payoutEligibility(ownWallet(user)));
