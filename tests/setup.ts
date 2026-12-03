/**
 * Test environment.
 *
 * The unit and integration tests exercise arithmetic, signature protocols and
 * permission rules — none of which needs a real credential. Supplying inert
 * values here means a missing environment does not fail a test that has
 * nothing to do with configuration.
 *
 * Nothing here is a working credential and nothing here is used to talk to a
 * real service. Tests that would need one are listed in DEPLOYMENT.md as
 * manual verification instead of being faked.
 */
process.env.NEXT_PUBLIC_APP_URL ??= "http://localhost:3000";
process.env.APP_BASE_URL ??= "http://localhost:3000";
process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://example.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??= "sb_publishable_test";
process.env.SUPABASE_SECRET_KEY ??= "sb_secret_test";
process.env.CLIPSDK_API_KEY ??= "clipsdk_test";
process.env.CLIPSDK_WEBHOOK_SECRET ??= "whsec_test";
process.env.R2_ACCOUNT_ID ??= "test-account";
process.env.R2_ACCESS_KEY_ID ??= "test-access-key";
process.env.R2_SECRET_ACCESS_KEY ??= "test-secret-key";
process.env.R2_PRIVATE_BUCKET ??= "zybble-private-test";
process.env.R2_PUBLIC_BUCKET ??= "zybble-showcase-test";
process.env.R2_PUBLIC_BASE_URL ??= "https://media.example.test";
process.env.DODO_PAYMENTS_API_KEY ??= "dodo_test";
process.env.DODO_PAYMENTS_WEBHOOK_KEY ??= "whsec_dodo_test";
process.env.DODO_PAYMENTS_ENVIRONMENT ??= "test_mode";
process.env.DODO_PRODUCT_STARTER ??= "pdt_starter_test";
process.env.DODO_PRODUCT_CREATOR ??= "pdt_creator_test";
process.env.DODO_PRODUCT_STUDIO ??= "pdt_studio_test";
process.env.RESEND_API_KEY ??= "re_test";
process.env.RESEND_FROM_EMAIL ??= "Zybble <no-reply@example.test>";
process.env.CONTACT_INBOX_EMAIL ??= "owner@example.test";
process.env.CRON_SECRET ??= "test-cron-secret";
