jest.mock('@nestjs/mapped-types', () => {
  const { IsOptional, getMetadataStorage } = require('class-validator');
  return {
    PartialType: (ClassRef: new () => object) => {
      abstract class PartialClassType extends ClassRef {}
      const storage = getMetadataStorage();
      const metadatas = storage.getTargetValidationMetadatas(
        ClassRef,
        '',
        false,
        false,
      );
      const keys = new Set(metadatas.map((m: { propertyName: string }) => m.propertyName));
      for (const key of keys) {
        IsOptional()(PartialClassType.prototype, key);
      }
      return PartialClassType;
    },
  };
});

import {
  ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AddressController } from './address.controller';
import { AddressService } from './address.service';

describe('AddressController (HTTP & DTO Validation)', () => {
  let app: INestApplication;

  const service = {
    create: jest.fn(),
    getAll: jest.fn(),
    update: jest.fn(),
    setDefault: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AddressController],
      providers: [{ provide: AddressService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.user = { id: 7 };
          return true;
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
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
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validPayload = {
    label: '  Rumah  ',
    recipient_name: '  Budi Santoso  ',
    phone: '081234567890',
    street_address: '  Jl. Braga No. 10  ',
    district: '  Sumur Bandung  ',
    city: '  Bandung  ',
    province: '  Jawa Barat  ',
    postal_code: '40111',
    country: '  Indonesia  ',
    courier_notes: '  Pagar hitam  ',
    is_default: true,
    latitude: '-6.9175',
    longitude: '107.6191',
  };

  describe('POST /addresses', () => {
    it('berhasil membuat alamat dan men-trim string serta mengonversi koordinat', async () => {
      service.create.mockResolvedValue({ id: 1, user_id: 7 });

      const res = await request(app.getHttpServer())
        .post('/addresses')
        .send(validPayload)
        .expect(200);

      expect(res.body).toEqual({
        status: 'success',
        message: 'Alamat berhasil ditambahkan',
        payload: { id: 1, user_id: 7 },
      });
      expect(service.create).toHaveBeenCalledWith(
        7,
        expect.objectContaining({
          label: 'Rumah',
          recipient_name: 'Budi Santoso',
          phone: '081234567890',
          street_address: 'Jl. Braga No. 10',
          city: 'Bandung',
          postal_code: '40111',
          latitude: -6.9175,
          longitude: 107.6191,
        }),
      );
    });

    it('mengonversi latitude dan longitude kosong menjadi null', async () => {
      service.create.mockResolvedValue({ id: 2, user_id: 7 });

      await request(app.getHttpServer())
        .post('/addresses')
        .send({ ...validPayload, latitude: '', longitude: '   ' })
        .expect(200);

      expect(service.create).toHaveBeenCalledWith(
        7,
        expect.objectContaining({
          latitude: null,
          longitude: null,
        }),
      );
    });

    it('menolak nomor telepon, kode pos, dan koordinat yang tidak valid', async () => {
      const res = await request(app.getHttpServer())
        .post('/addresses')
        .send({
          ...validPayload,
          phone: '12345',
          postal_code: 'ABCDE',
          latitude: '999',
          longitude: true,
        })
        .expect(400);

      expect(res.body.message).toEqual(
        expect.arrayContaining([
          expect.stringContaining('phone'),
          expect.stringContaining('postal_code'),
          expect.stringContaining('latitude'),
          expect.stringContaining('longitude'),
        ]),
      );
      expect(service.create).not.toHaveBeenCalled();
    });

    it('menolak field asing (forbidNonWhitelisted)', async () => {
      await request(app.getHttpServer())
        .post('/addresses')
        .send({ ...validPayload, unknown_field: 'hack' })
        .expect(400);

      expect(service.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /addresses', () => {
    it('mengembalikan daftar alamat milik pengguna', async () => {
      const items = [{ id: 1, label: 'Rumah', is_default: true }];
      service.getAll.mockResolvedValue(items);

      const res = await request(app.getHttpServer())
        .get('/addresses')
        .expect(200);

      expect(service.getAll).toHaveBeenCalledWith(7);
      expect(res.body).toEqual({
        status: 'success',
        message: 'Daftar alamat berhasil diambil',
        payload: items,
      });
    });
  });

  describe('PATCH /addresses/:id', () => {
    it('memperbarui sebagian field tanpa menimpa latitude/longitude menjadi null', async () => {
      service.update.mockResolvedValue({ id: 5, label: 'Kantor' });

      const res = await request(app.getHttpServer())
        .patch('/addresses/5')
        .send({ label: '  Kantor  ' })
        .expect(200);

      expect(res.body).toEqual({
        status: 'success',
        message: 'Alamat berhasil diperbarui',
        payload: { id: 5, label: 'Kantor' },
      });
      const passedDto = service.update.mock.calls[0][2];
      expect(service.update).toHaveBeenCalledWith(5, 7, expect.objectContaining({ label: 'Kantor' }));
      expect(passedDto.latitude).toBeUndefined();
      expect(passedDto.longitude).toBeUndefined();
    });

    it('menolak id non-numerik dengan 400', async () => {
      await request(app.getHttpServer())
        .patch('/addresses/bukan-angka')
        .send({ label: 'Kantor' })
        .expect(400);

      expect(service.update).not.toHaveBeenCalled();
    });
  });

  describe('PATCH /addresses/:id/default', () => {
    it('menjadikan alamat sebagai alamat utama', async () => {
      service.setDefault.mockResolvedValue({ id: 5, is_default: true });

      const res = await request(app.getHttpServer())
        .patch('/addresses/5/default')
        .expect(200);

      expect(service.setDefault).toHaveBeenCalledWith(5, 7);
      expect(res.body).toEqual({
        status: 'success',
        message: 'Alamat utama berhasil diperbarui',
        payload: { id: 5, is_default: true },
      });
    });
  });

  describe('DELETE /addresses/:id', () => {
    it('menghapus alamat milik pengguna', async () => {
      service.remove.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .delete('/addresses/5')
        .expect(200);

      expect(service.remove).toHaveBeenCalledWith(5, 7);
      expect(res.body).toEqual({
        status: 'success',
        message: 'Alamat berhasil dihapus',
      });
    });
  });
});
