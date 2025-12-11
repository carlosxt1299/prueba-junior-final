export type TipoTransaccion = 'DEPOSITO' | 'RETIRO';

export interface CreateTransaccionDTO {
  socio_id: number;
  tipo_transaccion: TipoTransaccion;
  monto: number;
}

export interface TransaccionResponseDTO {
  transaccion_id: number;
  socio_id: number;
  tipo_transaccion: TipoTransaccion;
  monto: number;
  fecha_transaccion: string; // ISO
}

export function toTransaccionResponse(raw: any): TransaccionResponseDTO {
  return {
    transaccion_id: raw.transaccion_id,
    socio_id: raw.socio_id ?? (raw.socio && raw.socio.socio_id),
    tipo_transaccion: raw.tipo_transaccion,
    monto: typeof raw.monto === 'string' ? parseFloat(raw.monto) : raw.monto,
    fecha_transaccion: raw.fecha_transaccion instanceof Date ? raw.fecha_transaccion.toISOString() : raw.fecha_transaccion,
  };
}
