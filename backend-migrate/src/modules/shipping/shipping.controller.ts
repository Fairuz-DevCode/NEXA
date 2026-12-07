import {
  Body,
  Controller,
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
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UpdateShippingDto } from './dto/update-shipping.dto';
import { ShippingService } from './shipping.service';
type AuthReq = { user: { id: number; role?: string } };
@Controller(['shippings', 'shipping'])
export class ShippingController {
  constructor(private readonly service: ShippingService) {}
  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  async calculate(@Body() d: any) {
    return { status: 'success', data: await this.service.calculate(d) };
  }
  @Patch('order/:orderId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(
    @Param('orderId', ParseIntPipe) id: number,
    @Body() d: UpdateShippingDto,
  ) {
    return { status: 'success', data: await this.service.update(id, d) };
  }
  @Get('order/:orderId') @UseGuards(JwtAuthGuard) async get(
    @Req() r: AuthReq,
    @Param('orderId', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      data: await this.service.get(r.user.id, id, r.user.role),
    };
  }
  @Patch('order/:orderId/complete') @UseGuards(JwtAuthGuard) async complete(
    @Req() r: AuthReq,
    @Param('orderId', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      data: await this.service.complete(r.user.id, id),
    };
  }
}
