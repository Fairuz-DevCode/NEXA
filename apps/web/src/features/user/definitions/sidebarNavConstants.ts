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
  { id: 'profile', label: 'Personal Information', icon: Info, routeTo: '/profile/personal' },
  { id: 'orders', label: 'My Orders', icon: Package, routeTo: '/profile/orders' },
  { id: 'wishlist', label: 'Wishlist', icon: Heart, routeTo: '/profile/wishlist' },
  { id: 'address', label: 'Addresses', icon: MapPin, routeTo: '/profile/addresses' },
  { id: 'vouchers', label: 'Vouchers & Promo', icon: Ticket, routeTo: '/profile/vouchers' },
  { id: 'feedback', label: 'Need Help / Feedback', icon: MessageSquare, routeTo: '/profile/feedback' },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck, routeTo: '/profile/security' },
];
