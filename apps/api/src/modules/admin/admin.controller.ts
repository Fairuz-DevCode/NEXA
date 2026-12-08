import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminService } from './admin.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import {
  FeedbackQueryDto,
  PaginationQueryDto,
} from './dto/pagination-query.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { UpsertStoreAddressDto } from './dto/upsert-store-address.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('dashboard')
  dashboard(@Query() query: DashboardQueryDto) {
    return this.service.getDashboardOverview(query);
  }

  @Get('audit-logs')
  audit() {
    return { logs: [], total: 0 };
  }

  @Get('audit-logs/export')
  export() {
    return '';
  }

  @Get('vouchers')
  vouchers(@Query() query: PaginationQueryDto) {
    return this.service.getVouchers(query);
  }

  @Post('vouchers')
  create(@Body() dto: CreateVoucherDto) {
    return this.service.createVoucher(dto);
  }

  @Put('vouchers/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVoucherDto,
  ) {
    return this.service.updateVoucher(id, dto);
  }

  @Patch('vouchers/:id/toggle')
  toggle(@Param('id', ParseIntPipe) id: number) {
    return this.service.toggleVoucherStatus(id);
  }

  @Delete('vouchers/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteVoucher(id);
  }

  @Get('customers')
  customers(@Query() query: PaginationQueryDto) {
    return this.service.getCustomers(query);
  }

  @Get('feedbacks')
  feedbacks(@Query() query: FeedbackQueryDto) {
    return this.service.getFeedbacks(query);
  }

  @Get('store-address')
  store() {
    return this.service.getStoreAddress();
  }

  @Put('store-address')
  updateStore(@Body() dto: UpsertStoreAddressDto) {
    return this.service.updateStoreAddress(dto);
  }

  @Get('store-addresses')
  stores() {
    return this.service.getStoreAddress();
  }

  @Post('store-addresses')
  createStore(@Body() dto: UpsertStoreAddressDto) {
    return this.service.createStoreBranch(dto);
  }

  @Put('store-addresses/:id')
  updateStoreBranch(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpsertStoreAddressDto,
  ) {
    return this.service.updateStoreBranch(id, dto);
  }

  @Patch('store-addresses/:id/primary')
  primary(@Param('id', ParseIntPipe) id: number) {
    return this.service.setPrimaryStoreBranch(id);
  }

  @Patch('store-addresses/:id/toggle')
  toggleStore(@Param('id', ParseIntPipe) id: number) {
    return this.service.toggleStoreBranchActive(id);
  }

  @Delete('store-addresses/:id')
  deleteStore(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteStoreBranch(id);
  }
}