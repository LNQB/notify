// src/ably/ably.controller.ts
import { Controller, Get, Req } from '@nestjs/common';
import { AblyService } from './ably.service';

/**
 * AblyController chịu trách nhiệm cung cấp các endpoint để client request token Ably dùng cho kết nối real-time.
 * 
 * Cụ thể:
 *   - Expose endpoint GET /api/ably/token để client lấy Ably token (dạng tokenRequest) dùng cho kết nối realtime từ frontend/mobile.
 *   - Ably token này thường được cấp quyền hạn chế, ví dụ chỉ cho subscribe vào các channel thuộc user (tùy service định nghĩa).
 *   - Giả định request đã được middleware xác thực và chèn user.id vào req.user.
 * 
 * Cách client sử dụng:
 *   - Gọi endpoint này để lấy tokenRequest, sau đó gọi Ably Realtime SDK với tokenRequest nhận được.
 */
@Controller('api/ably')
export class AblyController {
    constructor(private ably: AblyService) { }

    @Get('token')
    async getToken(@Req() req: any) {
        const userId = req.user.id; // lấy từ thông tin đã xác thực (ví dụ JWT hoặc session)
        const tokenRequest = await this.ably.createTokenRequestForUser(userId);
        return tokenRequest; // Client dùng thông tin này để lấy token kết nối với Ably realtime
    }
}
