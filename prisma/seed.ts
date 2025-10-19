import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // === CATEGORY ===
  let cat = await prisma.notificationCategory.findFirst({
    where: { name: 'booking' },
  });
  if (!cat) {
    cat = await prisma.notificationCategory.create({
      data: {
        name: 'booking',
        description: 'Đặt chỗ/đặt vé',
        status: 'active',
      },
    });
  }

  // === TEMPLATE ===
  let template = await prisma.notificationTemplate.findFirst({
    where: { name: 'booking_created' },
  });
  if (!template) {
    template = await prisma.notificationTemplate.create({
      data: {
        name: 'booking_created',
        templateCategoryId: cat.id,
        subjectTmpl: 'Đặt chỗ #{{bookingCode}} thành công',
        bodyTmpl:
          'Xin chào {{userName}}, bạn đã đặt sự kiện {{eventName}} vào {{startTime}}.',
        version: 'v1',
        isUsed: true,
        status: 'public',
      },
    });
  }

  console.log('✅ Seed done');
}

main().finally(() => prisma.$disconnect());
