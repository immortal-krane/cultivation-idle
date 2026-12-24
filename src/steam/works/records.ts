import { came } from '../page';
import type { Handler } from './registry';

export const records: Handler<'records'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
