import React from 'react';
import { Info, Package, MapPin, ShieldCheck, MessageSquare } from 'lucide-react';

export type ProfileTabType = 'profile' | 'orders' | 'address' | 'security' | 'feedback';

export interface ProfileNavLink {
  id: ProfileTabType;
  label: string;
  icon: React.ElementType;
}

export const PROFILE_NAV_LINKS: ProfileNavLink[] = [
  { id: 'profile', label: 'Personal Information', icon: Info },
  { id: 'orders', label: 'My orders', icon: Package },
  { id: 'address', label: 'Addresses', icon: MapPin },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck },
  { id: 'feedback', label: 'Need Help / Feedback', icon: MessageSquare },
];
