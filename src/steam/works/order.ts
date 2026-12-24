import { came } from '../page';
import type { Handler } from './registry';

export const order: Handler<'order'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
