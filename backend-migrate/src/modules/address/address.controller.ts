import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

type AuthenticatedRequest = { user: { id: number } };

@Controller('addresses')
@UseGuards(JwtAuthGuard)
export class AddressController {
  constructor(private readonly service: AddressService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAddressDto,
  ) {
    return {
      status: 'success',
      message: 'Alamat berhasil ditambahkan',
      payload: await this.service.create(req.user.id, dto),
    };
  }
  @Get()
  async findAll(@Req() req: AuthenticatedRequest) {
    return {
      status: 'success',
      message: 'Daftar alamat berhasil diambil',
      payload: await this.service.getAll(req.user.id),
    };
  }
  @Patch(':id/default')
  async setDefault(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      message: 'Alamat utama berhasil diperbarui',
      payload: await this.service.setDefault(id, req.user.id),
    };
  }
  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ) {
    return {
      status: 'success',
      message: 'Alamat berhasil diperbarui',
      payload: await this.service.update(id, req.user.id, dto),
    };
  }
  @Delete(':id')
  async remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.service.remove(id, req.user.id);
    return { status: 'success', message: 'Alamat berhasil dihapus' };
  }
}
