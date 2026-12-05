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
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  InvalidateCache,
  InvalidateCacheInterceptor,
} from '../../common/interceptors/invalidate-cache.interceptor';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly service: ProductService) {}
  @Get() async list(@Query() query: Record<string, string>) {
    const result = await this.service.list(query);
    return {
      status: 'success',
      message: 'Daftar produk berhasil diambil',
      payload: result,
    };
  }
  @Get(':id') async findOne(@Param('id') id: string) {
    return {
      status: 'success',
      message: 'Detail produk berhasil diambil',
      payload: await this.service.findOne(id),
    };
  }
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(InvalidateCacheInterceptor)
  @InvalidateCache('cache:/products*')
  async create(@Body() dto: CreateProductDto) {
    return {
      status: 'success',
      message: 'Produk berhasil dibuat',
      payload: await this.service.create(dto),
    };
  }
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(InvalidateCacheInterceptor)
  @InvalidateCache('cache:/products*')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return {
      status: 'success',
      message: 'Produk berhasil diperbarui',
      payload: await this.service.update(id, dto),
    };
  }
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(InvalidateCacheInterceptor)
  @InvalidateCache('cache:/products*')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { status: 'success', message: 'Produk berhasil dihapus' };
  }
}
