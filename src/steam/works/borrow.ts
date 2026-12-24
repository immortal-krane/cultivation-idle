import { came } from '../page';
import type { Handler } from './registry';

export const borrow: Handler<'borrow'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
