import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Role } from '@prisma/client';

dotenv.config();

async function createSuperAdmin() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();

    // Check if SUPER_ADMIN already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
    });

    if (existingAdmin) {
      console.log('Super admin already exists:', existingAdmin.email);
      await prisma.$disconnect();
      return;
    }

    // Read admin credentials from env
    const first_name = process.env.ADMIN_FIRSTNAME || 'Super';
    const last_name  = process.env.ADMIN_LASTNAME  || 'Admin';
    const email      = process.env.ADMIN_EMAIL;
    const phone      = process.env.ADMIN_PHONE     || null;
    const pass  = process.env.ADMIN_PASSWORD;

    if (!email || !pass) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in .env');
    }

    const password = await bcrypt.hash(pass, 10);

    const admin = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email,
        phone,
        password,
        role: Role.ADMIN,
      },
    });

    console.log('Super admin created successfully:', admin.email);
  } catch (error) {
    console.error('Error creating super admin:', error.message || error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();