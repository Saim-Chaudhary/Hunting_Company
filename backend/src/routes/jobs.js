import express from 'express';
import Job from '../models/Job.js';
import Joi from 'joi';

const router = express.Router();

/**
 * GET /api/jobs/search
 * Query parameters:
 *   - tech: comma-separated list of tech keywords (optional)
 *   - remoteOnly: boolean (optional, defaults to true)
 *   - experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Expert' (optional)
 *   - jobType: 'Internship' | 'Full-time' | 'Part-time' (optional)
 *   - page: page number (optional, default 1)
 *   - limit: items per page (optional, default 10)
 */
const schema = Joi.object({
  tech: Joi.string().allow('', null),
  remoteOnly: Joi.boolean(),
  experienceLevel: Joi.string().valid('Entry', 'Mid', 'Senior', 'Expert'),
  jobType: Joi.string().valid('Internship', 'Full-time', 'Part-time'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

router.get('/search', async (req, res, next) => {
  const parsedQuery = req.query;

  // Validate query parameters
  const { error, value } = schema.validate(parsedQuery);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const {
    tech,
    remoteOnly = true,
    experienceLevel,
    jobType,
    page: pageNum = 1,
    limit: limitNum = 10,
  } = value;

  const techList = tech
    ? tech
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    : null;

  try {
    // Build filter object
    const filter = {
      ...(techList && { techStack: { $in: techList } }),
      remoteOnly,
      ...(experienceLevel && { experienceLevel }),
      ...(jobType && { jobType }),
    };

    const jobs = await Job.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .exec();

    const total = await Job.countDocuments(filter);

    res.json({
      data: jobs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;