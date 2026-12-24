import { came } from '../page';
import type { Handler } from './registry';

export const rooms: Handler<'rooms'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
