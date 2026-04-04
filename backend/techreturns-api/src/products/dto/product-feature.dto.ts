import { IsString } from 'class-validator';

export class ProductFeatureDto {
  @IsString()
  text: string;
}
