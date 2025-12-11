import { Entity, PrimaryGeneratedColumn, Column, OneToMany, Check } from 'typeorm';
import { Transaccion } from './Transaccion';

@Entity({ name: 'socios' })
@Check(`"saldo_cuenta" >= 0`)
export class Socio {
  @PrimaryGeneratedColumn({ name: 'socio_id' })
  socio_id!: number;

  @Column({ name: 'nombre_completo', nullable: true })
  nombre_completo?: string;

  @Column({ name: 'identificacion', unique: true })
  identificacion!: string;

  @Column({ name: 'fecha_ingreso', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha_ingreso!: Date;

  @Column({ name: 'saldo_cuenta', type: 'numeric', precision: 15, scale: 2, default: 0 })
  saldo_cuenta!: string; // stored as string by numeric

  @OneToMany(() => Transaccion, (t) => t.socio)
  transacciones?: Transaccion[];
}
