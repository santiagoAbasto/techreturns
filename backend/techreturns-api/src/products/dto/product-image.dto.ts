import { IsBoolean, IsOptional, IsUrl } from 'class-validator';

export class ProductImageDto {
  @IsUrl()
  url: string;

  @IsOptional()
  @IsBoolean()
  isMain?: boolean;
}
