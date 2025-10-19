// src/ably/ably.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AblyService } from './ably.service';
import { AblyController } from './ably.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  providers: [AblyService],
  controllers: [AblyController],
  exports: [AblyService],
})
export class AblyModule { }
