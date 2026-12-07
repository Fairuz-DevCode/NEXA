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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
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
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}