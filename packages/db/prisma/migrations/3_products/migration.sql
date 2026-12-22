-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "icon" TEXT;

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "legacy_cuid" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "category_id" TEXT,
    "price_minor" INTEGER NOT NULL,
    "compare_at_minor" INTEGER,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "badge" TEXT,
    "image_urls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stock" INTEGER,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "products_legacy_cuid_key" ON "products"("legacy_cuid");

-- CreateIndex
CREATE INDEX "products_category_id_idx" ON "products"("category_id");

-- CreateIndex
CREATE INDEX "products_status_sort_order_idx" ON "products"("status", "sort_order");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Grants. New tables get none by default (see 2_db_roles).
-- The admin portal manages products (soft delete through deleted_at, so no DELETE).
-- The storefront only reads them.
GRANT SELECT, INSERT, UPDATE ON products TO ks_admin;
GRANT SELECT ON products TO ks_storefront;
