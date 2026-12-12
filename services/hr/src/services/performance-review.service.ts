import { PerformanceReviewRepository } from '../repositories/performance-review.repository.js';

export class PerformanceReviewService {
  constructor(private readonly performanceReviewRepository: PerformanceReviewRepository) {}

  async list() {
    return this.performanceReviewRepository.list();
  }
}
