import process from 'node:process';

export type ServiceDescriptor = {
  name: string;
  layer: 'gateway' | 'domain' | 'platform';
};

export const serviceDescriptor: ServiceDescriptor = {
  name: 'notifications',
  layer: 'platform',
};

if (process.env.NODE_ENV !== 'test') {
  console.log(`[bootstrap] ${serviceDescriptor.name} foundation ready`);
}
