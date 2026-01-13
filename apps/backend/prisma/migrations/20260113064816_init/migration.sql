-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "PackageStatus" AS ENUM ('CREATED', 'SELLER_SHIPPED', 'IN_CHINA_TRANSIT', 'WAREHOUSE_RECEIVED', 'LOADED_ON_TRUCK', 'IN_INTERNATIONAL_TRANSIT', 'AT_BORDER', 'CUSTOMS_CLEARING', 'ARRIVED_MONGOLIA', 'READY_FOR_PICKUP', 'DELIVERED');

-- CreateEnum
CREATE TYPE "CourierProvider" AS ENUM ('SF_EXPRESS', 'ZTO', 'YTO', 'YUNDA', 'STO', 'EMS', 'JD_LOGISTICS', 'CAINIAO', 'OTHER');

-- CreateEnum
CREATE TYPE "MasterShipmentStatus" AS ENUM ('CREATED', 'LOADING', 'LOADED', 'DEPARTED', 'AT_BORDER', 'CUSTOMS_CLEARING', 'IN_TRANSIT', 'ARRIVED', 'UNLOADING', 'UNLOADED');

-- CreateEnum
CREATE TYPE "ShippingRoute" AS ENUM ('GUANGZHOU_ULAANBAATAR', 'SHENZHEN_ULAANBAATAR', 'SHANGHAI_ULAANBAATAR', 'BEIJING_ULAANBAATAR', 'ERENHOT_ZAMYN_UUD');

-- CreateEnum
CREATE TYPE "EntityType" AS ENUM ('PACKAGE', 'MASTER_SHIPMENT');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "packages" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "external_tracking_number" TEXT NOT NULL,
    "courier" "CourierProvider" NOT NULL,
    "description" TEXT,
    "weight" DOUBLE PRECISION,
    "status" "PackageStatus" NOT NULL DEFAULT 'CREATED',
    "warehouse_received_at" TIMESTAMP(3),
    "master_shipment_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_shipments" (
    "id" TEXT NOT NULL,
    "truck_code" TEXT NOT NULL,
    "route" "ShippingRoute" NOT NULL,
    "status" "MasterShipmentStatus" NOT NULL DEFAULT 'CREATED',
    "driver_name" TEXT,
    "driver_phone" TEXT,
    "estimated_departure" TIMESTAMP(3),
    "departed_at" TIMESTAMP(3),
    "estimated_arrival" TIMESTAMP(3),
    "arrived_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "master_shipments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tracking_logs" (
    "id" TEXT NOT NULL,
    "entity_type" "EntityType" NOT NULL,
    "entity_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "metadata" JSONB,
    "created_by" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tracking_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "packages_user_id_idx" ON "packages"("user_id");

-- CreateIndex
CREATE INDEX "packages_external_tracking_number_idx" ON "packages"("external_tracking_number");

-- CreateIndex
CREATE INDEX "packages_master_shipment_id_idx" ON "packages"("master_shipment_id");

-- CreateIndex
CREATE INDEX "packages_status_idx" ON "packages"("status");

-- CreateIndex
CREATE UNIQUE INDEX "master_shipments_truck_code_key" ON "master_shipments"("truck_code");

-- CreateIndex
CREATE INDEX "master_shipments_status_idx" ON "master_shipments"("status");

-- CreateIndex
CREATE INDEX "master_shipments_truck_code_idx" ON "master_shipments"("truck_code");

-- CreateIndex
CREATE INDEX "tracking_logs_entity_type_entity_id_idx" ON "tracking_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "tracking_logs_timestamp_idx" ON "tracking_logs"("timestamp");

-- AddForeignKey
ALTER TABLE "packages" ADD CONSTRAINT "packages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "packages" ADD CONSTRAINT "packages_master_shipment_id_fkey" FOREIGN KEY ("master_shipment_id") REFERENCES "master_shipments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tracking_logs" ADD CONSTRAINT "tracking_log_package_fk" FOREIGN KEY ("entity_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tracking_logs" ADD CONSTRAINT "tracking_log_shipment_fk" FOREIGN KEY ("entity_id") REFERENCES "master_shipments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
