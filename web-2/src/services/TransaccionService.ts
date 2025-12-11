import { AppDataSource } from '../data-source';
import { Socio } from '../entity/Socio';
import { Transaccion } from '../entity/Transaccion';
import { TransaccionRepository } from '../repository/TransaccionRepository';
import { SocioRepository } from '../repository/SocioRepository';
import { CreateTransaccionDTO } from '../dto/transaccion.dto';

export class TransaccionService {
  private transRepo: TransaccionRepository;
  private socioRepo: SocioRepository;

  constructor() {
    this.transRepo = new TransaccionRepository();
    this.socioRepo = new SocioRepository();
  }

  async listAll(): Promise<Transaccion[]> {
    return this.transRepo.findAll();
  }

  async create(dto: CreateTransaccionDTO): Promise<Transaccion> {
    const ds = AppDataSource;

    return await ds.transaction(async (manager) => {
      const socioRepository = new SocioRepository(manager);
      const transRepository = new TransaccionRepository(manager);

      const socio = await socioRepository.findById(dto.socio_id);
      if (!socio) throw { status: 404, message: 'socio not found' };

      const current = parseFloat(socio.saldo_cuenta as any);
      const monto = dto.monto;
      if (!(monto > 0)) throw { status: 400, message: 'monto must be > 0' };

      let newSaldo = current;
      if (dto.tipo_transaccion === 'DEPOSITO') {
        newSaldo = current + monto;
      } else if (dto.tipo_transaccion === 'RETIRO') {
        if (current < monto) throw { status: 400, message: 'insufficient funds' };
        newSaldo = current - monto;
      } else {
        throw { status: 400, message: 'invalid tipo_transaccion' };
      }

      socio.saldo_cuenta = newSaldo.toFixed(2) as any;
      await socioRepository.save(socio);

      const t = await transRepository.create({
        socio: socio as Socio,
        tipo_transaccion: dto.tipo_transaccion,
        monto: monto.toFixed(2) as any,
      } as Partial<Transaccion>);

      return t;
    });
  }
}
