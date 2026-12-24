import { came } from '../page';
import type { Handler } from './registry';

export const care: Handler<'care'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
