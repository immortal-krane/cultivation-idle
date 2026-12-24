import { came } from '../page';
import type { Handler } from './registry';

export const spar: Handler<'spar'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
