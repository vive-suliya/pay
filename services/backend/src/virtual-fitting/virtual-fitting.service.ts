import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const FormData = require('form-data');
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VirtualFittingService {
  private readonly aiServiceUrl = 'http://127.0.0.1:8001/api/v1/virtual-tryon';

  constructor(
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService,
  ) {}

  async processTryOn(
    userImage: Express.Multer.File,
    garmentImage: Express.Multer.File,
    garmentType: string,
    userId: string = 'dummy-user-id',
    consultationId?: string,
  ) {
    const formData = new FormData();
    formData.append('user_image', userImage.buffer, { filename: userImage.originalname });
    formData.append('garment_image', garmentImage.buffer, { filename: garmentImage.originalname });
    formData.append('garment_type', garmentType);

    try {
      const response = await firstValueFrom(
        this.httpService.post(this.aiServiceUrl, formData, {
          headers: formData.getHeaders(),
        }),
      );
      
      const vtoData = response.data;

      // DB에 결과 저장 (DB 연결이 실패해도 AI 결과는 반환하도록 예외 처리)
      let virtualFitting: any = null;
      try {
        virtualFitting = await this.prisma.virtualFitting.create({
          data: {
            userId: userId,
            consultationId: consultationId || 'dummy-consultation-id',
            userImageUrl: 'pending-upload-url',
            garmentImageUrl: 'pending-upload-url',
            resultImageUrl: vtoData.result_image_url,
            garmentType: garmentType,
            processingTime: vtoData.processing_time,
            modelVersion: vtoData.metadata?.model_version,
            metadata: vtoData.metadata,
          },
        });
      } catch (dbError) {
        console.error('Database Storage Error (Skipping):', dbError.message);
      }

      return {
        success: true,
        data: virtualFitting || {
          resultImageUrl: vtoData.result_image_url,
          processingTime: vtoData.processing_time,
          metadata: vtoData.metadata,
        },
      };
    } catch (error) {
      console.error('AI VTO Error:', error);
      return {
        success: false,
        message: 'Failed to process AI Virtual Try-On',
        error: error.response?.data || error.message,
      };
    }
  }
}
