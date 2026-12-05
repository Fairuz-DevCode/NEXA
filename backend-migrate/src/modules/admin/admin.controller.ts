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
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('dashboard') dashboard() {
    return this.service.dashboard();
  }
  @Get('audit-logs') audit() {
    return { logs: [], total: 0 };
  }
  @Get('audit-logs/export') export() {
    return '';
  }
  @Get('vouchers') vouchers(@Query() q: any) {
    return this.service.vouchers(q);
  }
  @Post('vouchers') create(@Body() d: any) {
    return this.service.createVoucher(d);
  }
  @Put('vouchers/:id') update(
    @Param('id', ParseIntPipe) id: number,
    @Body() d: any,
  ) {
    return this.service.updateVoucher(id, d);
  }
  @Patch('vouchers/:id/toggle') toggle(@Param('id', ParseIntPipe) id: number) {
    return this.service.toggleVoucher(id);
  }
  @Delete('vouchers/:id') remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteVoucher(id);
  }
  @Get('customers') customers(@Query() q: any) {
    return this.service.customers(q);
  }
  @Get('feedbacks') feedbacks(@Query() q: any) {
    return this.service.feedbacks(q);
  }
  @Get('store-address') store() {
    return this.service.getStoreAddress();
  }
  @Put('store-address') updateStore(@Body() d: any) {
    return this.service.updateStoreAddress(d);
  }
  @Get('store-addresses') stores() {
    return this.service.getStoreAddress();
  }
  @Post('store-addresses') createStore(@Body() d: any) {
    return this.service.createStoreBranch(d);
  }
  @Put('store-addresses/:id') updateStoreBranch(
    @Param('id', ParseIntPipe) id: number,
    @Body() d: any,
  ) {
    return this.service.updateStoreBranch(id, d);
  }
  @Patch('store-addresses/:id/primary') primary(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.setPrimaryStoreBranch(id);
  }
  @Patch('store-addresses/:id/toggle') toggleStore(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.toggleStoreBranchActive(id);
  }
  @Delete('store-addresses/:id') deleteStore(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.deleteStoreBranch(id);
  }
}
