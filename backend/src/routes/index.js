import { Router } from 'express';
import auth from './auth.js';
import ai from './ai.js';
import jobs from './jobs.js';
import leads from './leads.js';

const router = Router();

router.use('/auth', auth);
router.use('/ai', ai);
router.use('/jobs', jobs);
router.use('/leads', leads);
// Placeholder for other feature routes that will be added later

export default router;