// The schools of the Steam world. None yet: Willow Staff Hall is written (willowStaffHall.ts) and comes here when the owner has
// read its words.
import type { School } from './types';

export const SCHOOLS: School[] = [];
export const SCHOOL_BY_ID = new Map(SCHOOLS.map((s) => [s.id, s]));
