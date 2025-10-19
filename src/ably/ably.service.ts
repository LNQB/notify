// src/ably/ably.service.ts

import { Injectable } from '@nestjs/common';
import * as Ably from 'ably';
import { ConfigService } from '@nestjs/config';

/**
 * AblyService là một service giúp ứng dụng NestJS của bạn giao tiếp với Ably (một nền tảng real-time/pub-sub messaging).
 * 
 * Chức năng:
 *   - Kết nối đến Ably bằng API key (lấy từ config/env)
 *   - Cho phép server gửi (publish) sự kiện lên channel bất kỳ (ví dụ: thông báo đến client)
 *   - Tạo token request cho client - cấp quyền cụ thể (chỉ cho subscribe vào channel riêng của user) để dùng với Ably client phía frontend
 * 
 * Ví dụ thực tế:
 * ------------
 * // Ví dụ 1: Server gửi thông báo new message về channel chat:42
 * await ablyService.publish('chat:42', 'new-message', { content: 'Hello', from: 'userA' });
 * 
 * // Ví dụ 2: Tạo token request để client dùng lấy ably token realtime (chỉ cho subscribe channel user:123:notify)
 * const tokenRequest = await ablyService.createTokenRequestForUser('123');
 * // Client sẽ gọi ably.auth.authorize(tokenRequest) hoặc kết nối ably realtime với authUrl trỏ vào endpoint NestJS này.
 */
@Injectable()
export class AblyService {
    private rest: Ably.Rest;

    constructor(private cfg: ConfigService) {
        // Lấy api key từ biến môi trường/config để kết nối Ably
        const ablyApiKey = this.cfg.get<string>('ABLY_API_KEY');
        if (!ablyApiKey) {
            throw new Error('Missing ABLY_API_KEY in environment/config');
        }
        this.rest = new Ably.Rest(ablyApiKey);
    }

    /**
     * Gửi (publish) một payload lên channel cụ thể trên Ably.
     * Ví dụ: await ablyService.publish('room:abc', 'chat', { text: 'hi' });
     */
    async publish(channelName: string, name: string, data: any) {
        const ch = this.rest.channels.get(channelName);
        await ch.publish(name, data);
    }

    /**
     * Tạo một token request để cấp cho client Ably phía frontend/mobile.
     * Token này chỉ cho phép subscribe vào channel user:{userId}:notify.
     * 
     * Ví dụ:
     *   const token = await ablyService.createTokenRequestForUser('456');
     *   // Gửi token này về cho client sử dụng để kết nối Ably realtime phía frontend.
     */
    async createTokenRequestForUser(userId: string) {
        const ttl = Number(this.cfg.get('ABLY_TOKEN_TTL_SEC') ?? 3600) * 1000; // Token sống 1 giờ (mặc định)
        const capability = {
            [`user:${userId}:notify`]: ['subscribe'],
        };
        // @ts-ignore (types rộng: Ably định nghĩa kiểu loose)
        return this.rest.auth.createTokenRequest({ ttl, capability });
    }
}

