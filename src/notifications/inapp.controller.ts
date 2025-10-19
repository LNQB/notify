// src/notifications/inapp.controller.ts
import { Controller, Get, Post, Param, Req, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/notifications/inapp')
export class InappController {
  constructor(private prisma: PrismaService) {}

  // Danh sách in-app đã deliver cho user hiện tại (render on the fly)
  @Get()
  async list(@Req() req: any, @Query('limit') limit = 20) {
    const userId = req.user.id;

    const items = await this.prisma.notificationInappChannel.findMany({
      where: {
        status: 'delivered',
        recipient: { receiverId: userId },
      },
      take: Number(limit),
      orderBy: { id: 'desc' },
      include: {
        recipient: {
          include: {
            notification: { include: { template: true } },
          },
        },
      },
    });

    return items.map((it) => {
      const data = (it.recipient.notification.data as any) ?? {};
      const tmpl = it.recipient.notification.template;
      const title = tmpl?.subjectTmpl
        ? require('handlebars').compile(tmpl.subjectTmpl)(data)
        : 'Notification';
      const message = tmpl?.bodyTmpl
        ? require('handlebars').compile(tmpl.bodyTmpl)(data)
        : '';
      return {
        id: it.id,
        notificationId: it.recipient.notificationId,
        title,
        message,
        deeplink: data.deeplink ?? '/notifications',
        readAt: it.readAt,
      };
    });
  }

  // Đánh dấu read
  @Post(':inappId/read')
  async markRead(@Req() req: any, @Param('inappId') inappId: string) {
    const userId = req.user.id;
    // bảo vệ: chỉ cho update record của chính mình
    const rec = await this.prisma.notificationInappChannel.findUnique({
      where: { id: inappId },
      include: { recipient: true },
    });
    if (!rec || rec.recipient.receiverId !== userId) return { ok: false };

    await this.prisma.notificationInappChannel.update({
      where: { id: inappId },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }
}
