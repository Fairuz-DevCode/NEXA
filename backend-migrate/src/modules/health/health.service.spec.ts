import { HealthService } from './health.service';
describe('HealthService', () => {
  it('melaporkan database dan Redis sehat', async () => {
    const prisma: any = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    };
    const redis: any = { ping: jest.fn().mockResolvedValue('PONG') };
    await expect(new HealthService(prisma, redis).check()).resolves.toEqual(
      expect.objectContaining({
        status: 'healthy',
        checks: {
          database: expect.objectContaining({ status: 'up' }),
          redis: expect.objectContaining({ status: 'up' }),
        },
      }),
    );
  });
  it('melaporkan degraded saat Redis gagal', async () => {
    const prisma: any = { $queryRaw: jest.fn().mockResolvedValue([]) };
    const redis: any = { ping: jest.fn().mockRejectedValue(new Error('down')) };
    await expect(new HealthService(prisma, redis).check()).resolves.toEqual(
      expect.objectContaining({
        status: 'degraded',
        checks: {
          redis: { status: 'down', error: 'down' },
          database: expect.objectContaining({ status: 'up' }),
        },
      }),
    );
  });
});
