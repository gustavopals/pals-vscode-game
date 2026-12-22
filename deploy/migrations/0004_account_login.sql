ALTER TABLE "accounts" ADD COLUMN "login_name" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD COLUMN "predecessor_hash" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_login_name_key" UNIQUE("login_name");--> statement-breakpoint
-- As sessões abertas nasceram com 30 dias contados da criação (ADR 0024): passam a valer um ano, para
-- ninguém perder o feudo antes de o servidor novo renovar a sessão dele pela primeira vez.
UPDATE "sessions" SET "expires_at" = now() + interval '365 days' WHERE "revoked_at" IS NULL AND "expires_at" > now();
