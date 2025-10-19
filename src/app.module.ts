import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AblyModule } from './ably/ably.module';
import { PrismaService } from './prisma/prisma.service';
import { NotificationsModule } from './notifications/notifications.module';
import { InappDispatcherService } from './notifications/inapp-dispatcher.service';

@Module({
  imports: [AblyModule, NotificationsModule],
  controllers: [AppController],
  providers: [AppService, PrismaService, InappDispatcherService],
})
export class AppModule {}
