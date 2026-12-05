import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AddressController } from '../../../../src/modules/address/address.controller';
import { AddressService } from '../../../../src/modules/address/address.service';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';

describe('Integrasi HTTP Address', () => {
  let app: INestApplication;
  const service = {
    create: jest.fn(),
    getAll: jest.fn(),
    update: jest.fn(),
    setDefault: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [AddressController],
      providers: [{ provide: AddressService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: any) => {
          context.switchToHttp().getRequest().user = { id: 7 };
          return true;
        },
      })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('GET /addresses mengembalikan daftar alamat pengguna', async () => {
    service.getAll.mockResolvedValue([{ id: 1, user_id: 7 }]);
    await request(app.getHttpServer())
      .get('/addresses')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          status: 'success',
          message: 'Daftar alamat berhasil diambil',
          payload: [{ id: 1, user_id: 7 }],
        });
      });
  });

  it('POST /addresses memvalidasi dan meneruskan data alamat', async () => {
    service.create.mockResolvedValue({ id: 1 });
    await request(app.getHttpServer())
      .post('/addresses')
      .send({
        label: 'Rumah',
        phone: '+628123456789',
        street_address: 'Jl. Mawar No. 1',
        city: 'Bandung',
        postal_code: '40111',
      })
      .expect(200);
    expect(service.create).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ label: 'Rumah', country: 'Indonesia' }),
    );
  });

  it('POST /addresses menolak data alamat yang tidak valid', async () => {
    await request(app.getHttpServer())
      .post('/addresses')
      .send({ label: '', phone: 'salah', city: 'Bandung' })
      .expect(400);
    expect(service.create).toHaveBeenCalledTimes(1);
  });

  it('PATCH /addresses/:id/default meneruskan id dalam bentuk angka', async () => {
    service.setDefault.mockResolvedValue({ id: 3, is_default: true });
    await request(app.getHttpServer())
      .patch('/addresses/3/default')
      .expect(200);
    expect(service.setDefault).toHaveBeenCalledWith(3, 7);
  });

  it('PATCH /addresses/:id/default menolak id yang bukan angka', async () => {
    await request(app.getHttpServer())
      .patch('/addresses/tidak-valid/default')
      .expect(400);
  });

  it('PATCH /addresses/:id meneruskan perubahan alamat', async () => {
    service.update.mockResolvedValue({ id: 3, label: 'Kantor' });
    await request(app.getHttpServer())
      .patch('/addresses/3')
      .send({ label: 'Kantor' })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(3, 7, { label: 'Kantor' });
  });

  it('DELETE /addresses/:id menghapus alamat', async () => {
    service.remove.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .delete('/addresses/3')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({
          status: 'success',
          message: 'Alamat berhasil dihapus',
        });
      });
    expect(service.remove).toHaveBeenCalledWith(3, 7);
  });
});
