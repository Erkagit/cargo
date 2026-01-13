import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@cargo.mn' },
    update: {},
    create: {
      email: 'admin@cargo.mn',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      phone: '+97699001122',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test user
  const testUserPassword = await bcrypt.hash('user123', 12);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: testUserPassword,
      firstName: 'Test',
      lastName: 'User',
      role: 'USER',
      phone: '+97699112233',
    },
  });
  console.log('✅ Test user created:', testUser.email);

  // Create sample master shipment
  const masterShipment = await prisma.masterShipment.upsert({
    where: { truckCode: 'MN-10001' },
    update: {},
    create: {
      truckCode: 'MN-10001',
      route: 'GUANGZHOU_ULAANBAATAR',
      status: 'LOADING',
      driverName: 'Batbold',
      driverPhone: '+97699887766',
      estimatedDeparture: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      estimatedArrival: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    },
  });
  console.log('✅ Master shipment created:', masterShipment.truckCode);

  // Create sample packages
  const packages = await Promise.all([
    prisma.package.create({
      data: {
        userId: testUser.id,
        externalTrackingNumber: 'SF1234567890',
        courier: 'SF_EXPRESS',
        description: 'Electronics - Phone case',
        weight: 0.5,
        status: 'WAREHOUSE_RECEIVED',
        warehouseReceivedAt: new Date(),
        masterShipmentId: masterShipment.id,
      },
    }),
    prisma.package.create({
      data: {
        userId: testUser.id,
        externalTrackingNumber: 'ZTO9876543210',
        courier: 'ZTO',
        description: 'Clothing - Winter jacket',
        weight: 1.2,
        status: 'IN_CHINA_TRANSIT',
      },
    }),
    prisma.package.create({
      data: {
        userId: testUser.id,
        externalTrackingNumber: 'YTO5555666677',
        courier: 'YTO',
        description: 'Books and stationery',
        weight: 2.5,
        status: 'CREATED',
      },
    }),
  ]);
  console.log('✅ Sample packages created:', packages.length);

  // Create tracking logs
  await prisma.trackingLog.createMany({
    data: [
      {
        entityType: 'PACKAGE',
        entityId: packages[0].id,
        packageId: packages[0].id,
        status: 'CREATED',
        description: 'Package registered in system',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        entityType: 'PACKAGE',
        entityId: packages[0].id,
        packageId: packages[0].id,
        status: 'SELLER_SHIPPED',
        description: 'Seller shipped the package',
        location: 'Shenzhen, China',
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      },
      {
        entityType: 'PACKAGE',
        entityId: packages[0].id,
        packageId: packages[0].id,
        status: 'IN_CHINA_TRANSIT',
        description: 'Package in transit to warehouse',
        location: 'Guangzhou, China',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        entityType: 'PACKAGE',
        entityId: packages[0].id,
        packageId: packages[0].id,
        status: 'WAREHOUSE_RECEIVED',
        description: 'Package received at Guangzhou warehouse',
        location: 'Guangzhou Warehouse',
        timestamp: new Date(),
      },
      {
        entityType: 'MASTER_SHIPMENT',
        entityId: masterShipment.id,
        masterShipmentId: masterShipment.id,
        status: 'CREATED',
        description: 'Master shipment created',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        entityType: 'MASTER_SHIPMENT',
        entityId: masterShipment.id,
        masterShipmentId: masterShipment.id,
        status: 'LOADING',
        description: 'Loading packages onto truck',
        location: 'Guangzhou Warehouse',
        timestamp: new Date(),
      },
    ],
  });
  console.log(' Tracking logs created');

  console.log(' Database seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
