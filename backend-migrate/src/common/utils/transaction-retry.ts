import { Prisma } from '@prisma/client';
import { PrismaService } from '../../core/prisma/prisma.service';

export async function executeWithRetry<T>(
  prisma: PrismaService,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  maxRetries = 3,
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await prisma.$transaction(fn);
    } catch (error: unknown) {
      attempt += 1;
      const code = (error as { code?: string })?.code;
      const isRetryable = code === 'P2034' || code === '40001';
      if (!isRetryable || attempt >= maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 50 * attempt));
    }
  }
}
