-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "color" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "colors" TEXT NOT NULL DEFAULT '[]',
ADD COLUMN     "sizeStock" TEXT NOT NULL DEFAULT '{}';
