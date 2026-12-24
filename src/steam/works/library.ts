import { came } from '../page';
import type { Handler } from './registry';

export const library: Handler<'library'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
