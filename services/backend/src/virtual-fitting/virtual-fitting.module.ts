import { Module } from '@nestjs/common';
import { VirtualFittingController } from './virtual-fitting.controller';
import { VirtualFittingService } from './virtual-fitting.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [VirtualFittingController],
  providers: [VirtualFittingService],
})
export class VirtualFittingModule {}
