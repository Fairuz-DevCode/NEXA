import { ReviewService } from './review.service';
describe('ReviewService', () => {
  const prisma: any = {
    product_reviews: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
      create: jest.fn(),
    },
  };
  const service = new ReviewService(prisma);
  beforeEach(() => jest.clearAllMocks());
  it('menggabungkan statistik dan ulasan', async () => {
    prisma.product_reviews.findMany.mockResolvedValue([
      {
        id: 1,
        product_id: 2,
        rating: 5,
        comment: 'Bagus',
        created_at: new Date(),
        users: { name: 'A' },
      },
    ]);
    prisma.product_reviews.aggregate.mockResolvedValue({
      _avg: { rating: 4.5 },
      _count: { id: 2 },
    });
    await expect(service.get(2)).resolves.toEqual(
      expect.objectContaining({ stats: { avg_rating: 4.5, total_reviews: 2 } }),
    );
  });
  it('menyimpan ulasan dengan user dan produk', async () => {
    prisma.product_reviews.create.mockResolvedValue({ id: 1 });
    await service.create(8, 2, { rating: 5, comment: 'Bagus' });
    expect(prisma.product_reviews.create).toHaveBeenCalledWith({
      data: { user_id: 8, product_id: 2, rating: 5, comment: 'Bagus' },
    });
  });
});
