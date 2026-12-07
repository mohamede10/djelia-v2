import type { UserProfile } from './authService';

/**
 * Un seul compte gère l'application : admin@djelia.com.
 * Le rôle Firestore reste nécessaire pour les écritures, mais l'affichage de
 * l'espace d'administration est volontairement limité à cette adresse.
 */
export const ADMIN_EMAIL = 'admin@djelia.com';

export const isDjeliaAdmin = (user?: UserProfile | null): boolean =>
  !!user && (user.email || '').trim().toLowerCase() === ADMIN_EMAIL;
