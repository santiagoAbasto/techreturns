import {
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

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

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
      storage: diskStorage({
        destination: './uploads/products',
        filename: (_, file, cb) => {
          const unique = `${Date.now()}-${Math.random() * 1e9}`;
          cb(null, unique + extname(file.originalname));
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
