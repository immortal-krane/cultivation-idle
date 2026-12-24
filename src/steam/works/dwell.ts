import { came } from '../page';
import type { Handler } from './registry';

export const dwell: Handler<'dwell'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
