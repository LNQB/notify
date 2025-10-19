// src/notifications/inapp-dispatcher.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AblyService } from '../ably/ably.service';
import Handlebars from 'handlebars';

@Injectable()
export class InappDispatcherService implements OnModuleInit {
  private readonly logger = new Logger('InappDispatcher');

  constructor(private prisma: PrismaService, private ably: AblyService) {}

  onModuleInit() {
    // chạy mỗi 2s, bạn có thể dùng @nestjs/schedule sau
    setInterval(() => this.tick().catch(e => this.logger.error(e)), 2000);
  }

  private async tick() {
    const batch = await this.prisma.notificationInappChannel.findMany({
      where: { status: 'queued' },
      take: 50,
      orderBy: { id: 'asc' },
      include: {
        recipient: {
          include: {
            notification: {
              include: { template: true },
            },
            receiver: true,
          },
        },
      },
    });

    for (const item of batch) {
      const { recipient } = item;
      const userId = recipient.receiverId;

      // Render title/message/deeplink từ template + data
      let title = 'Notification';
      let message = '';
      let deeplink = '/notifications';

      try {
        const data = recipient.notification.data as any;
        const tmpl = recipient.notification.template;

        if (tmpl?.subjectTmpl) {
          title = Handlebars.compile(tmpl.subjectTmpl)(data);
        }
        if (tmpl?.bodyTmpl) {
          message = Handlebars.compile(tmpl.bodyTmpl)(data);
        }
        // nếu bạn truyền deeplink trong data
        if (data?.deeplink) deeplink = data.deeplink;

        const channel = `user:${userId}:notify`;
        const payload = {
          notificationId: recipient.notificationId,
          title,
          message,
          deeplink,
          createdAt: recipient.notification.createdAt,
        };

        await this.ably.publish(channel, 'inapp.notify', payload);

        await this.prisma.notificationInappChannel.update({
          where: { id: item.id },
          data: { status: 'delivered' },
        });
      } catch (err) {
        await this.prisma.notificationInappChannel.update({
          where: { id: item.id },
          data: { status: 'failed' },
        });
        this.logger.error(`Publish failed inapp ${item.id}: ${err?.message}`);
      }
    }
  }
}
