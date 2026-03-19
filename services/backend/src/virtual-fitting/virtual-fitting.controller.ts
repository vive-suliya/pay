import { Controller, Post, UseInterceptors, UploadedFiles, Body } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { VirtualFittingService } from './virtual-fitting.service';

@Controller('virtual-tryon')
export class VirtualFittingController {
  constructor(private readonly virtualFittingService: VirtualFittingService) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'userImage', maxCount: 1 },
    { name: 'garmentImage', maxCount: 1 },
  ]))
  async create(
    @UploadedFiles() files: { userImage?: Express.Multer.File[], garmentImage?: Express.Multer.File[] },
    @Body('garmentType') garmentType: string,
  ) {
    if (!files?.userImage?.[0] || !files?.garmentImage?.[0]) {
      return {
        success: false,
        message: 'Both user image and garment image are required',
      };
    }

    return this.virtualFittingService.processTryOn(
      files.userImage[0],
      files.garmentImage[0],
      garmentType,
    );
  }
}
