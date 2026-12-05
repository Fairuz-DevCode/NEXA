-- AlterTable addresses
ALTER TABLE "addresses"
  ADD COLUMN IF NOT EXISTS "recipient_name" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "district" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "province" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "courier_notes" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "is_default" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "latitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "longitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP(6);

-- AlterTable orders (Address & Recipient Snapshot)
ALTER TABLE "orders"
  ADD COLUMN IF NOT EXISTS "voucher_code" VARCHAR(50),
  ADD COLUMN IF NOT EXISTS "discount_amount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "shipping_label" VARCHAR(50),
  ADD COLUMN IF NOT EXISTS "shipping_recipient_name" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "shipping_phone" VARCHAR(30),
  ADD COLUMN IF NOT EXISTS "shipping_street_address" TEXT,
  ADD COLUMN IF NOT EXISTS "shipping_district" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "shipping_city" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "shipping_province" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "shipping_postal_code" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "shipping_country" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "shipping_courier_notes" VARCHAR(255);

-- AlterTable users
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "avatar_url" VARCHAR(500),
  ADD COLUMN IF NOT EXISTS "gender" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "birth_date" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "preferred_shoe_size" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "preferred_clothing_size" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "preferred_style" VARCHAR(50),
  ADD COLUMN IF NOT EXISTS "notification_prefs" JSONB,
  ADD COLUMN IF NOT EXISTS "loyalty_points" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP(6);

CREATE INDEX IF NOT EXISTS "users_deleted_at_idx" ON "users"("deleted_at");
