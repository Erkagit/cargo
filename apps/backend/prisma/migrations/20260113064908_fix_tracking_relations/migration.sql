-- DropForeignKey
ALTER TABLE "tracking_logs" DROP CONSTRAINT "tracking_log_package_fk";

-- DropForeignKey
ALTER TABLE "tracking_logs" DROP CONSTRAINT "tracking_log_shipment_fk";

-- AlterTable
ALTER TABLE "tracking_logs" ADD COLUMN     "master_shipment_id" TEXT,
ADD COLUMN     "package_id" TEXT;

-- AddForeignKey
ALTER TABLE "tracking_logs" ADD CONSTRAINT "tracking_logs_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tracking_logs" ADD CONSTRAINT "tracking_logs_master_shipment_id_fkey" FOREIGN KEY ("master_shipment_id") REFERENCES "master_shipments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
