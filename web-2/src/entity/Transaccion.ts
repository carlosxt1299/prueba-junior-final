import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check } from 'typeorm';
import { Socio } from './Socio';

export type TipoTransaccion = 'DEPOSITO' | 'RETIRO';

@Entity({ name: 'transacciones' })
@Check(`"monto" > 0`)
@Check(`"tipo_transaccion" = 'DEPOSITO' OR "tipo_transaccion" = 'RETIRO'`)
export class Transaccion {
  @PrimaryGeneratedColumn({ name: 'transaccion_id' })
  transaccion_id!: number;

  @ManyToOne(() => Socio, (s) => s.transacciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'socio_id' })
  socio!: Socio;

  @Column({ name: 'tipo_transaccion' })
  tipo_transaccion!: TipoTransaccion;

  @Column({ name: 'monto', type: 'numeric', precision: 15, scale: 2 })
  monto!: string;

  @Column({ name: 'fecha_transaccion', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha_transaccion!: Date;
}
