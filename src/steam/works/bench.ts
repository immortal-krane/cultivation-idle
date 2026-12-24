import { came } from '../page';
import type { Handler } from './registry';

export const bench: Handler<'bench'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
