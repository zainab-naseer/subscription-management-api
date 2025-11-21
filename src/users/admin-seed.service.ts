import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(private readonly usersService: UsersService, private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.debug('ADMIN_EMAIL or ADMIN_PASSWORD not set, skipping admin seed');
      return;
    }

    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      this.logger.debug(`Admin user ${email} already exists`);
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    await this.usersService.create({ email, password: hash, role: 'admin' });
    this.logger.log(`Seeded admin user ${email}`);
  }
}
