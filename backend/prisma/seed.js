const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash('password123', salt);

  await prisma.user.createMany({
    data: [
      { name: 'Pastor John', email: 'pastor@cms.com', password, role: 'Pastor' },
      { name: 'Admin Alice', email: 'admin@cms.com', password, role: 'Admin Team' },
      { name: 'Leader Bob', email: 'leader@cms.com', password, role: 'Ward Leader', ward: 'North Ward' },
    ],
    skipDuplicates: true
  });
  console.log('Database Seeded');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });