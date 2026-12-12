import type { NextFunction, Request, Response } from 'express';
import type { AnyZodObject, ZodTypeAny } from 'zod';

import { ValidationError } from '../utils/error.util.js';

type ValidationSchemas = {
  body?: ZodTypeAny;
  params?: AnyZodObject;
  query?: AnyZodObject;
};

export const validate = (schemas: ValidationSchemas) => {
  return (request: Request, _response: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        request.body = schemas.body.parse(request.body);
      }

      if (schemas.params) {
        request.params = schemas.params.parse(request.params);
      }

      if (schemas.query) {
        request.query = schemas.query.parse(request.query);
      }

      next();
    } catch (error) {
      next(new ValidationError('Request validation failed', error));
    }
  };
};
