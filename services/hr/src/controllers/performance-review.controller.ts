import type { Request, Response } from 'express';

import { PerformanceReviewService } from '../services/performance-review.service.js';
import { sendSuccess } from '../utils/response.util.js';

export class PerformanceReviewController {
  constructor(private readonly performanceReviewService: PerformanceReviewService) {}

  list = async (_request: Request, response: Response) => {
    const reviews = await this.performanceReviewService.list();

    return sendSuccess(
      response,
      200,
      'Performance reviews loaded',
      reviews,
      {
        source: 'mock-adapter',
      },
    );
  };
}
