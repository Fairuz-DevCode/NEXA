import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  imageMulterOptions,
  saveProductImageWebp,
} from '../../common/utils/image-upload';
import {
  CreateProductDto,
  ProductFeedQueryDto,
  ProductQueryDto,
  UpdateProductDto,
} from './dto';
import { ProductCatalogService, ProductService } from './services';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly productCatalogService: ProductCatalogService,
  ) {}

  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.productCatalogService.findAll(query);
  }

  @Get('feed')
  getFeed(@Query() query: ProductFeedQueryDto) {
    return this.productCatalogService.getFeed(query);
  }

  @Get('slug/*path')
  resolveSlug(@Param('path') path: string | string[]) {
    const slugArray = Array.isArray(path)
      ? path
      : path.split('/').filter(Boolean);
    return this.productCatalogService.resolveSlugPath(slugArray);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(FileInterceptor('img_url', imageMulterOptions))
  async create(
    @Body() dto: CreateProductDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file?.buffer) {
      dto.img_url = await saveProductImageWebp(file.buffer);
    }
    return this.productService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(FileInterceptor('img_url', imageMulterOptions))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file?.buffer) {
      dto.img_url = await saveProductImageWebp(file.buffer);
    }
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}