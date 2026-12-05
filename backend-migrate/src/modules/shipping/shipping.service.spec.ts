import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ShippingService } from './shipping.service';
describe('ShippingService', () => {
  const prisma: any = {
    orders: { findUnique: jest.fn(), update: jest.fn() },
    shippings: { findFirst: jest.fn(), update: jest.fn(), create: jest.fn() },
    $transaction: jest.fn(),
  };
  const biteship: any = { calculateRates: jest.fn() };
  const service = new ShippingService(prisma, biteship);
  beforeEach(() => jest.clearAllMocks());
  it('menolak update pengiriman sebelum order dibayar', async () => {
    prisma.orders.findUnique.mockResolvedValue({ id: 3, status: 'pending' });
    await expect(
      service.update(3, {
        courier: 'JNE',
        tracking_number: 'X',
        shipping_status: 'shipped',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
  it('menolak pengiriman yang bukan milik user', async () => {
    prisma.orders.findUnique.mockResolvedValue({ id: 3, user_id: 7 });
    await expect(service.get(8, 3)).rejects.toBeInstanceOf(NotFoundException);
  });
  it('memvalidasi data kalkulasi sebelum memanggil Biteship', async () => {
    await expect(service.calculate({})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(biteship.calculateRates).not.toHaveBeenCalled();
  });
});
