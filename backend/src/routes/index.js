import { Router } from 'express';
import auth from './auth.js';
import ai from './ai.js';
import jobs from './jobs.js';
import internships from './internships.js';
import leads from './leads.js';
import resume from './resume.js';
import coverLetter from './coverLetter.js';
import proposals from './proposals.js';
import applications from './applications.js';
import agents from './agents.js';
import dashboard from './dashboard.js';

const router = Router();

router.use('/auth', auth);
router.use('/ai', ai);
router.use('/jobs', jobs);
router.use('/internships', internships);
router.use('/leads', leads);
router.use('/resume', resume);
router.use('/cover-letter', coverLetter);
router.use('/proposals', proposals);
router.use('/applications', applications);
router.use('/agents', agents);
router.use('/dashboard', dashboard);

export default router;
