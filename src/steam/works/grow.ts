import { came } from '../page';
import type { Handler } from './registry';

export const grow: Handler<'grow'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
