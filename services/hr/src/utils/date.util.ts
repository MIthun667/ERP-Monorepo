import { ValidationError } from './error.util.js';

export const toDate = (value: string | Date): Date => {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new ValidationError('Invalid date value');
  }

  return date;
};

export const startOfToday = (): Date => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
