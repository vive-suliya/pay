import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VirtualFittingModule } from './virtual-fitting/virtual-fitting.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, VirtualFittingModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
