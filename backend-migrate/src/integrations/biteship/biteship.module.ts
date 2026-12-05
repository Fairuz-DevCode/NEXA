import { Global, Module } from '@nestjs/common';
import { BiteshipService } from './biteship.service';

@Global()
@Module({
  providers: [BiteshipService],
  exports: [BiteshipService],
})
export class BiteshipModule {}
