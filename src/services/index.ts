import { mockService } from './mockService';
import type { PricoraService } from './types';

/** Swap this for an HTTP implementation once the Spring Boot API exists. */
export const api: PricoraService = mockService;
