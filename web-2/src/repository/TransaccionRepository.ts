import { Repository, EntityManager } from 'typeorm';
import { Transaccion } from '../entity/Transaccion';
import { AppDataSource } from '../data-source';

export class TransaccionRepository {
  private repo: Repository<Transaccion>;

  constructor(manager?: EntityManager) {
    this.repo = manager ? manager.getRepository(Transaccion) : AppDataSource.getRepository(Transaccion);
  }

  findAll(): Promise<Transaccion[]> {
    return this.repo.find({ relations: ['socio'] });
  }

  create(data: Partial<Transaccion>): Promise<Transaccion> {
    const e = this.repo.create(data);
    return this.repo.save(e);
  }
}
