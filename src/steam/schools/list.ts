// The schools of the Steam world. One comes here when the owner has said yes to its words.
import type { School } from './types';
import { WILLOW_STAFF_HALL } from './willowStaffHall';

export const SCHOOLS: School[] = [WILLOW_STAFF_HALL];
export const SCHOOL_BY_ID = new Map(SCHOOLS.map((s) => [s.id, s]));
