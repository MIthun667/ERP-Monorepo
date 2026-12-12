export const createServiceBanner = (serviceName: string): string =>
  `[bootstrap] ${serviceName} foundation ready`;

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
