import { came } from '../page';
import type { Handler } from './registry';

export const judge: Handler<'judge'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
