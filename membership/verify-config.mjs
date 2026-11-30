import { createClerkClient } from '@clerk/backend';

const { CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, MEMBERSHIP_828_OWNER_ID, MEMBERSHIP_APP } = process.env;

if (!/^user_[A-Za-z0-9]+$/.test(MEMBERSHIP_828_OWNER_ID ?? '') ||
    !CLERK_PUBLISHABLE_KEY?.startsWith('pk_live_') || !CLERK_SECRET_KEY?.startsWith('sk_live_') ||
    !['blog', 'math'].includes(MEMBERSHIP_APP)) {
  throw new Error('Membership production configuration is incomplete');
}

let owner;
try {
  const clerk = createClerkClient({ publishableKey: CLERK_PUBLISHABLE_KEY, secretKey: CLERK_SECRET_KEY });
  owner = await clerk.users.getUser(MEMBERSHIP_828_OWNER_ID);
} catch (error) {
  throw new Error(`Could not verify the owner in Clerk (${error.status ?? 'request failed'})`);
}

if (owner.banned || owner.locked || !owner.emailAddresses.some(email =>
  email.id === owner.primaryEmailAddressId && email.verification?.status === 'verified')) {
  throw new Error('The owner account needs an active, verified primary email');
}

console.log(`Verified the production Clerk connection and the owner account for ${MEMBERSHIP_APP}`);
