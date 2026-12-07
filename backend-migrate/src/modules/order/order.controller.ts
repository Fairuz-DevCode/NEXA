import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  AdminOrderQueryDto,
  CreateOrderDto,
  UpdateOrderStatusDto,
  UserOrderQueryDto,
  ValidatePromoDto,
} from './dto';
import { OrderAdminService, OrderService } from './services';

type AuthenticatedRequest = { user: { id: number; role: string } };

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly orderAdminService: OrderAdminService,
  ) {}

  // ============================================================================
  // USER ENDPOINTS
  // ============================================================================

  @Post()
  createOrder(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateOrderDto,
  ) {
    return this.orderService.createOrder(req.user.id, dto);
  }

  @Post('validate-promo')
  validatePromo(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ValidatePromoDto,
  ) {
    return this.orderService.validatePromo(req.user.id, dto);
  }

  @Get()
  getUserOrders(
    @Req() req: AuthenticatedRequest,
    @Query() query: UserOrderQueryDto,
  ) {
    return this.orderService.getUserOrders(req.user.id, query);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getAllOrdersForAdmin(@Query() query: AdminOrderQueryDto) {
    return this.orderAdminService.getAllOrders(query);
  }

  @Patch('admin/:id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  updateOrderStatusByAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orderAdminService.updateOrderStatus(id, dto);
  }

  @Get(':id')
  getOrderDetail(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.getOrderDetail(req.user.id, id, req.user.role);
  }

  @Patch(':id/cancel')
  cancelOrder(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.cancelOrder(req.user.id, id);
  }
}