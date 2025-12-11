export interface CreateSocioDTO {
  nombre_completo?: string;
  identificacion: string;
}

export interface UpdateSocioDTO {
  nombre_completo?: string;
  // optional balance adjustment (admin-only)
  saldo_cuenta?: number;
}

export interface SocioResponseDTO {
  socio_id: number;
  nombre_completo?: string;
  identificacion: string;
  fecha_ingreso: string; // ISO
  saldo_cuenta: number;
}

export function toSocioResponse(raw: any): SocioResponseDTO {
  return {
    socio_id: raw.socio_id,
    nombre_completo: raw.nombre_completo,
    identificacion: raw.identificacion,
    fecha_ingreso: raw.fecha_ingreso instanceof Date ? raw.fecha_ingreso.toISOString() : raw.fecha_ingreso,
    saldo_cuenta: typeof raw.saldo_cuenta === 'string' ? parseFloat(raw.saldo_cuenta) : raw.saldo_cuenta,
  };
}

export function toSocioListResponse(raw: any) {
  return {
    socio_id: raw.socio_id,
    nombre_completo: raw.nombre_completo,
    saldo_cuenta: typeof raw.saldo_cuenta === 'string' ? parseFloat(raw.saldo_cuenta) : raw.saldo_cuenta,
  };
}
