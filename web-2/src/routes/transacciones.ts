import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth';
import { TransaccionService } from '../services/TransaccionService';
import { CreateTransaccionDTO, toTransaccionResponse } from '../dto/transaccion.dto';

const router = Router();
const svc = new TransaccionService();

router.use(authenticateJWT);

router.get('/', async (req: Request, res: Response) => {
  try {
    const list = await svc.listAll();
    res.json(list.map(toTransaccionResponse));
  } catch (err: any) {
    res.status(500).json({ message: 'error listing transacciones', detail: err.message });
  }
});

// Create a transaction — requires a valid JWT. No API key required.
router.post('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const dto: CreateTransaccionDTO = req.body;
    if (!dto.socio_id || !dto.tipo_transaccion || !dto.monto) return res.status(400).json({ message: 'socio_id, tipo_transaccion and monto required' });
    const created = await svc.create(dto);
    res.status(201).json(toTransaccionResponse(created));
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    res.status(500).json({ message: 'error creating transaccion', detail: err.message || err });
  }
});

export default router;
