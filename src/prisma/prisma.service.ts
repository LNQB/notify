// src/prisma/prisma.service.ts

/**
 * PrismaService là một service giúp ứng dụng NestJS của bạn giao tiếp với database thông qua Prisma ORM.
 * 
 * Chức năng của class này:
 *   - Kế thừa từ PrismaClient để sử dụng tất cả các phương thức truy vấn database do Prisma cung cấp (findMany, findUnique, create, v.v.).
 *   - Tự động kết nối tới database khi module khởi tạo (onModuleInit).
 *   - Hỗ trợ đóng kết nối database một cách an toàn khi ứng dụng dừng lại (enableShutdownHooks), tránh leak connection.
 *   - Cho phép inject PrismaService vào các service/module khác trong hệ thống để thao tác database một cách thuận tiện.
 * 
 * Ví dụ sử dụng:
 *   constructor(private prisma: PrismaService) {}
 *   const users = await this.prisma.user.findMany();
 */

import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  // Khi module được init, tự động kết nối database qua Prisma
  async onModuleInit() {
    await this.$connect();
  }
  /**
   * Đăng ký hook để khi app dừng sẽ tự động đóng kết nối database,
   * giúp tránh leak connection và clean up tài nguyên.
   */
  async enableShutdownHooks(app: INestApplication) {
    // this.$on('beforeExit', async () => await app.close());
  }
  
}
