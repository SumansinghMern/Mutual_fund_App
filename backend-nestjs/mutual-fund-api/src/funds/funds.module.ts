import { Module } from '@nestjs/common';
import { FundsController } from './funds.controller';
import { FundsService } from './funds.service';
import { AppService } from '../app.service';

@Module({
  controllers: [FundsController],
  providers: [FundsService, AppService],
})
export class FundsModule {}