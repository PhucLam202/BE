import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      username: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  // Create test users
  const testUsers = [
    {
      email: 'john@example.com',
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
      role: 'USER' as const,
    },
    {
      email: 'jane@example.com',
      username: 'janedoe',
      firstName: 'Jane',
      lastName: 'Doe',
      role: 'USER' as const,
    },
    {
      email: 'moderator@example.com',
      username: 'moderator',
      firstName: 'Moderator',
      lastName: 'User',
      role: 'MODERATOR' as const,
    },
  ];

  for (const userData of testUsers) {
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
  }

  console.log('Database seeded successfully!');
  console.log('Created users:');
  console.log(`- Admin: ${adminUser.email}`);
  console.log(`- ${testUsers.length} test users`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });