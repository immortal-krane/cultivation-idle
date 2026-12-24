import { came } from '../page';
import type { Handler } from './registry';

export const pool: Handler<'pool'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
