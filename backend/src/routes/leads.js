import express from 'express';
import Lead from '../models/Lead.js';
import Joi from 'joi';
const router = express.Router();

/**
 * GET /api/leads/search
 * Query parameters:
 *   - niche: string (optional)
 *   - page: number (optional, default 1)
 *   - limit: number (optional, default 10)
 */
const schema = Joi.object({
  niche: Joi.string().allow('', null),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

router.get('/search', async (req, res, next) => {
  const parsedQuery = req.query;
  const { error, value } = schema.validate(parsedQuery);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const { niche, page: pageNum = 1, limit: limitNum = 10 } = value;

  try {
    const filter = {
      ...(niche && { niche: new RegExp(niche, 'i') }),
    };

    const leads = await Lead.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .exec();

    const total = await Lead.countDocuments(filter);

    res.json({
      data: leads,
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