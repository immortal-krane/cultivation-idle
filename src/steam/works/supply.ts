import { came } from '../page';
import type { Handler } from './registry';

export const supply: Handler<'supply'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
