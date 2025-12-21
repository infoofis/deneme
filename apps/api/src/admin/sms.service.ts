import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendOtp(phone: string, otp: string) {
    // Placeholder for real provider
    this.logger.log(`Sending OTP ${otp} to ${phone}`);
    return true;
  }
}
