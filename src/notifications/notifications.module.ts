// src/notifications/notifications.module.ts
import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AblyModule } from '../ably/ably.module';
import { NotificationService } from './notifications.service';
import { InappDispatcherService } from './inapp-dispatcher.service';
import { InappController } from './inapp.controller';

@Module({
  imports: [AblyModule],
  providers: [PrismaService, NotificationService, InappDispatcherService],
  controllers: [InappController],
  exports: [NotificationService],
})
export class NotificationsModule {}
