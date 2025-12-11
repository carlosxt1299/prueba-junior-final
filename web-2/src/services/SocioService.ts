import { AppDataSource } from '../data-source';
import { Socio } from '../entity/Socio';
import { SocioRepository } from '../repository/SocioRepository';
import { CreateSocioDTO, UpdateSocioDTO } from '../dto/socio.dto';

export class SocioService {
  private repo: SocioRepository;

  constructor() {
    this.repo = new SocioRepository();
  }

  async listAll(): Promise<Socio[]> {
    return this.repo.findAll();
  }

  async getById(socio_id: number): Promise<Socio | null> {
    return this.repo.findById(socio_id);
  }

  async create(data: CreateSocioDTO): Promise<Socio> {
    // ensure unique identificacion
    const existing = await this.repo.findByIdentificacion(data.identificacion);
    if (existing) throw new Error('identificacion already exists');
    const s = await this.repo.create({
      nombre_completo: data.nombre_completo,
      identificacion: data.identificacion,
      // saldo_cuenta will default to 0 via DB
    } as Partial<Socio>);
    return s;
  }

  async update(socio_id: number, data: UpdateSocioDTO): Promise<Socio> {
    const s = await this.repo.findById(socio_id);
    if (!s) throw new Error('socio not found');
    s.nombre_completo = data.nombre_completo ?? s.nombre_completo;
    // allow admin to set saldo if provided
    if (typeof data.saldo_cuenta !== 'undefined') {
      // coerce to number and store as string (numeric DB column stored as string)
      const val = Number(data.saldo_cuenta)
      if (Number.isNaN(val)) throw new Error('invalid saldo_cuenta')
      s.saldo_cuenta = val.toFixed(2)
    }
    return this.repo.save(s);
  }

  async delete(socio_id: number): Promise<void> {
    const s = await this.repo.findById(socio_id);
    if (!s) throw new Error('socio not found');
    await this.repo.remove(s);
  }
}
