import { came } from '../page';
import type { Handler } from './registry';

export const gift: Handler<'gift'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
