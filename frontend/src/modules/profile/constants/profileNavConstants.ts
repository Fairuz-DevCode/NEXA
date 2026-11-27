import React from 'react';
import { Info, Package, Heart, MapPin, Ticket, ShieldCheck, MessageSquare } from 'lucide-react';

export type ProfileTabType =
  | 'profile'
  | 'orders'
  | 'wishlist'
  | 'address'
  | 'vouchers'
  | 'security'
  | 'feedback';

export interface ProfileNavLink {
  id: ProfileTabType;
  label: string;
  icon: React.ElementType;
  routeTo?: string;
}

export const PROFILE_NAV_LINKS: ProfileNavLink[] = [
  { id: 'profile', label: 'Personal Information', icon: Info },
  { id: 'orders', label: 'My orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'address', label: 'Addresses', icon: MapPin },
  { id: 'vouchers', label: 'Vouchers & Promo', icon: Ticket },
  { id: 'feedback', label: 'Need Help / Feedback', icon: MessageSquare },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck },
];
