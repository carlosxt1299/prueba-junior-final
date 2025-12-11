import { Repository, EntityManager } from 'typeorm';
import { Socio } from '../entity/Socio';
import { AppDataSource } from '../data-source';

export class SocioRepository {
  private repo: Repository<Socio>;

  constructor(manager?: EntityManager) {
    this.repo = manager ? manager.getRepository(Socio) : AppDataSource.getRepository(Socio);
  }

  findAll(): Promise<Socio[]> {
    return this.repo.find();
  }

  findById(socio_id: number): Promise<Socio | null> {
    return this.repo.findOneBy({ socio_id });
  }

  findByIdentificacion(identificacion: string): Promise<Socio | null> {
    return this.repo.findOneBy({ identificacion });
  }

  create(data: Partial<Socio>): Promise<Socio> {
    const e = this.repo.create(data);
    return this.repo.save(e);
  }

  save(socio: Socio): Promise<Socio> {
    return this.repo.save(socio);
  }

  remove(socio: Socio): Promise<Socio> {
    return this.repo.remove(socio);
  }
}
