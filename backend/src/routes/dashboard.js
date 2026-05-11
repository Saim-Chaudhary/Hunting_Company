import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import Job from '../models/Job.js';
import Internship from '../models/Internship.js';
import Lead from '../models/Lead.js';
import Application from '../models/Application.js';
import Agent from '../models/Agent.js';

const router = express.Router();
router.use(authenticateJWT);

router.get('/stats', async (req, res, next) => {
  try {
    const [jobs, internships, leads, applications, agents, activeAgents, appsByStatus] = await Promise.all([
      Job.countDocuments(),
      Internship.countDocuments(),
      Lead.countDocuments(),
      Application.countDocuments(),
      Agent.countDocuments(),
      Agent.countDocuments({ isActive: true }),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);

    const appStatusCounts = { applied: 0, interview: 0, rejected: 0, accepted: 0 };
    appsByStatus.forEach(stat => {
      if (appStatusCounts[stat._id] !== undefined) appStatusCounts[stat._id] = stat.count;
    });

    res.json({
      data: {
        totals: { jobs, internships, leads, applications, agents, activeAgents },
        applications: appStatusCounts
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
