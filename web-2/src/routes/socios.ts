import { Router, Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { authenticateJWT } from '../middleware/auth';
import { SocioService } from '../services/SocioService';
import { CreateSocioDTO, UpdateSocioDTO, toSocioResponse, toSocioListResponse } from '../dto/socio.dto';

const router = Router();
const svc = new SocioService();

router.use(authenticateJWT);

router.get('/', async (req: Request, res: Response) => {
  try {
    const list = await svc.listAll();
    res.json(list.map(toSocioListResponse));
  } catch (err: any) {
    res.status(500).json({ message: 'error listing socios', detail: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const s = await svc.getById(id);
    if (!s) return res.status(404).json({ message: 'socio not found' });
    res.json(toSocioResponse(s));
  } catch (err: any) {
    res.status(500).json({ message: 'error fetching socio', detail: err.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const dto: CreateSocioDTO = req.body;
    if (!dto.identificacion) return res.status(400).json({ message: 'identificacion required' });
    const created = await svc.create(dto);
    res.status(201).json(toSocioResponse(created));
  } catch (err: any) {
    if (err.message && err.message.includes('identificacion already exists')) return res.status(400).json({ message: 'identificacion already exists' });
    res.status(err.status || 500).json({ message: err.message || 'error creating socio' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const dto: UpdateSocioDTO = req.body;
    // if request tries to modify saldo_cuenta, ensure requester is admin
    if (typeof dto.saldo_cuenta !== 'undefined') {
      const r = req as AuthRequest
      const adminName = process.env.ADMIN_USERNAME || 'admin'
      if (!r.user || r.user.username !== adminName) return res.status(403).json({ message: 'only admin can modify saldo' })
    }
    const updated = await svc.update(id, dto);
    res.json(toSocioResponse(updated));
  } catch (err: any) {
    res.status(err.status || 500).json({ message: err.message || 'error updating socio' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const r = req as AuthRequest
    const adminName = process.env.ADMIN_USERNAME || 'admin'
    if (!r.user || r.user.username !== adminName) return res.status(403).json({ message: 'only admin can delete socios' })
    const id = Number(req.params.id);
    await svc.delete(id);
    res.json({ message: 'deleted' });
  } catch (err: any) {
    res.status(err.status || 500).json({ message: err.message || 'error deleting socio' });
  }
});

export default router;
