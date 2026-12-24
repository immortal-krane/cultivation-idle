import { came } from '../page';
import type { Handler } from './registry';

export const contest: Handler<'contest'> = { button: () => ({ label: '', hide: true }), press: () => came({}) };
