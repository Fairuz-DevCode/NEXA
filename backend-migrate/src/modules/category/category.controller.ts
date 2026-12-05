import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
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
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Controller('categories')
export class CategoryController {
  constructor(private readonly service: CategoryService) {}

  @Get()
  async findAll() {
    return {
      status: 'success',
      message: 'Daftar kategori berhasil diambil',
      payload: { categories: await this.service.getAll() },
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(InvalidateCacheInterceptor)
  @InvalidateCache('cache:/categories*')
  async create(@Body() dto: CreateCategoryDto) {
    return {
      status: 'success',
      message: 'Kategori berhasil dibuat',
      payload: await this.service.create(dto),
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(InvalidateCacheInterceptor)
  @InvalidateCache('cache:/categories*')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { status: 'success', message: 'Kategori berhasil dihapus' };
  }
}
