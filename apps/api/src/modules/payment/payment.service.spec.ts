import { NotFoundException } from '@nestjs/common';
import { PaymentService } from './payment.service';
describe('PaymentService', () => {
  const prisma: any = {
    orders: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    payments: { create: jest.fn(), updateMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const midtrans: any = {
    coreApi: { charge: jest.fn() },
    snap: { createTransaction: jest.fn() },
  };
  const service = new PaymentService(prisma, midtrans);
  beforeEach(() => jest.clearAllMocks());
  it('menolak pembayaran untuk order pengguna lain', async () => {
    prisma.orders.findUnique.mockResolvedValue({ id: 2, user_id: 7 });
    await expect(
      service.create(8, { order_id: 2, payment_type: 'snap' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
  it('membuat transaksi Midtrans untuk order pending', async () => {
    prisma.orders.findUnique.mockResolvedValue({
      id: 2,
      user_id: 8,
      status: 'pending',
      order_number: 'ORD-1',
      total_amount: 500,
    });
    midtrans.snap.createTransaction.mockResolvedValue({
      token: 't',
      redirect_url: 'https://pay',
    });
    prisma.payments.create.mockResolvedValue({
      id: 4,
      order_id: 2,
      payment_type: 'snap',
      transaction_status: 'pending',
      payment_url: 'https://pay',
    });
    await expect(
      service.create(8, { order_id: 2, payment_type: 'snap' }),
    ).resolves.toEqual(
      expect.objectContaining({ snap_token: 't', gross_amount: 500 }),
    );
  });
  it('mengabaikan callback order yang tidak dikenal', async () => {
    prisma.orders.findFirst.mockResolvedValue(null);
    await expect(
      service.notification({
        order_id: 'ORD-1',
        transaction_status: 'settlement',
      }),
    ).resolves.toBeUndefined();
  });
});
