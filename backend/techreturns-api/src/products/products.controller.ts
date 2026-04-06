import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  Param,
  UseGuards,
  NotFoundException,
  UploadedFile,
  UseInterceptors,
  Patch,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /* =========================
     CATÁLOGO PÚBLICO
  ========================= */
  @Get()
  findAllPublic(
    @Query('q') q?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '12',
  ) {
    return this.productsService.findAllPublic({
      q,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: Number(page),
      limit: Number(limit),
    });
  }

  /* =========================
     ADMIN — LISTADO
  ========================= */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin')
  findAllAdmin(
    @Query('q') q?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    return this.productsService.findAllAdmin({
      q,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: Number(page),
      limit: Number(limit),
    });
  }

  /* =========================
     DETALLE
  ========================= */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOne(id);
    if (!product) throw new NotFoundException();
    return product;
  }

  /* =========================
     CREAR
  ========================= */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  /* =========================
     ACTUALIZAR
  ========================= */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: CreateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  /* =========================
     TOGGLE ACTIVO
  ========================= */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.productsService.toggleActive(id);
  }

  /* =========================
     IMÁGENES
  ========================= */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post(':id/images')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
      },
      fileFilter: (_, file, cb) => {
        const extension = extname(file.originalname).toLowerCase();
        const mimeType = file.mimetype.toLowerCase();

        if (
          !ALLOWED_IMAGE_MIME_TYPES.has(mimeType) ||
          !ALLOWED_IMAGE_EXTENSIONS.has(extension)
        ) {
          return cb(
            new BadRequestException(
              'Solo se permiten imagenes JPG, PNG o WEBP de hasta 5 MB.',
            ),
            false,
          );
        }

        return cb(null, true);
      },
      storage: diskStorage({
        destination: './uploads/products',
        filename: (_, file, cb) => {
          const extension = extname(file.originalname).toLowerCase();
          cb(null, `${randomUUID()}${extension}`);
        },
      }),
    }),
  )
  uploadImage(
    @Param('id') productId: string,
    @UploadedFile() file: { filename: string } | undefined,
  ) {
    if (!file) throw new NotFoundException('Archivo no recibido');
    return this.productsService.addImage(productId, file.filename);
  }
}
