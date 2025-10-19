// src/notifications/notifications.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type CreateInAppInput = {
  templateId: string;        // hoặc null nếu bạn muốn render tay
  data: any;                 // context json cho template
  recipients: string[];      // userIds
  priority?: string;         // ví dụ 'normal' | 'high'
};

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  /** Tạo 1 notification + recipients + in-app queued */
  async createInApp(input: CreateInAppInput) {
    const { templateId, data, recipients, priority = 'normal' } = input;

    const notification = await this.prisma.notification.create({
      data: { templateId, data, priority },
    });

    // tạo recipients + inapp channels
    for (const userId of recipients) {
      const rec = await this.prisma.notificationRecipient.create({
        data: {
          notificationId: notification.id,
          receiverId: userId,
        },
      });
      await this.prisma.notificationInappChannel.create({
        data: {
          recipientId: rec.id,
          status: 'queued',
        },
      });
    }
    return { notificationId: notification.id };
  }
}
