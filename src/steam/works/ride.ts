import { came } from '../page';
import type { Handler } from './registry';

export const ride: Handler<'ride'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
