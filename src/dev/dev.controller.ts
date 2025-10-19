// src/dev/dev.controller.ts (tùy bạn)
import { Controller, Post, Body } from '@nestjs/common';
import { NotificationService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/dev')
export class DevController {
  constructor(private notif: NotificationService, private prisma: PrismaService) {}

  @Post('demo-booking-created')
  async demo(@Body() dto: any) {
    const template = await this.prisma.notificationTemplate.findFirst({
        where: { name: 'booking_created' },
      });
      if (!template) throw new Error('Template not found');
      
    return this.notif.createInApp({
      templateId: template.id,
      data: {
        bookingCode: dto.bookingCode,
        userName: dto.userName,
        eventName: dto.eventName,
        startTime: dto.startTime,
        deeplink: `/bookings/${dto.bookingId}`,
      },
      recipients: [dto.userId],
    });
  }
}
