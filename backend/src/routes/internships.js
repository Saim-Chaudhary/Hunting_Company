import express from 'express';
import Internship from '../models/Internship.js';
import Joi from 'joi';

const router = express.Router();

/**
 * GET /api/internships/search
 */
const schema = Joi.object({
  tech: Joi.string().allow('', null),
  remoteOnly: Joi.boolean(),
  level: Joi.string().valid('Beginner', 'Mid'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

router.get('/search', async (req, res, next) => {
  const parsedQuery = req.query;

  const { error, value } = schema.validate(parsedQuery);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const { tech, remoteOnly, level, page: pageNum = 1, limit: limitNum = 10 } = value;
  const techList = tech ? tech.split(',').map(item => item.trim()).filter(Boolean) : null;

  try {
    const filter = {
      ...(techList && { techStack: { $in: techList } }),
      ...(remoteOnly !== undefined && { remoteOnly }),
      ...(level && { level }),
    };

    const internships = await Internship.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .exec();

    const total = await Internship.countDocuments(filter);

    res.json({
      data: internships,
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
