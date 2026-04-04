import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class ProductImageDto {
  @IsUrl()
  url: string;

  @IsOptional()
  @IsBoolean()
  isMain?: boolean;
}