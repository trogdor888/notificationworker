const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    const user = await prisma.users.create({
      data: {
        user_id: 'test-user-001',
        email: 'test@example.com',
        username: 'testuser'
      }
    });
    console.log('Test user created:', user);
  } catch (error) {
    console.error('Error creating user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();