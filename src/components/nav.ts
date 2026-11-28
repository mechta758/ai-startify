import { Bot, FlaskConical, Gauge, Gem, GraduationCap, Handshake, House, IdCard, LayoutDashboard, Menu, ScanFace, ShieldCheck, Store, Trophy, UsersRound, type LucideIcon } from 'lucide-react-native';
import type { Role } from '@/data/types';
import type { TKey } from '@/i18n';

export interface NavItem { href: string; key: TKey; icon: LucideIcon; group?: 'core' | 'eco' }

export const NAV: Record<Role, NavItem[]> = {
  participant: [
    { href: '/', key: 'home', icon: House },
    { href: '/mentor', key: 'mentor', icon: Bot },
    { href: '/passport', key: 'passport', icon: IdCard },
    { href: '/quality', key: 'quality', icon: Gauge },
    { href: '/squad', key: 'squad', icon: UsersRound },
    { href: '/match', key: 'match', icon: Handshake },
    { href: '/research', key: 'research', icon: FlaskConical },
    { href: '/pitch', key: 'pitch', icon: ShieldCheck, group: 'eco' },
    { href: '/cup', key: 'cup', icon: Trophy, group: 'eco' },
    { href: '/angels', key: 'angels', icon: Gem, group: 'eco' },
    { href: '/marketplace', key: 'marketplace', icon: Store, group: 'eco' },
  ],
  ambassador: [
    { href: '/ambassador', key: 'workshops', icon: GraduationCap },
    { href: '/research', key: 'research', icon: FlaskConical },
    { href: '/marketplace', key: 'marketplace', icon: Store, group: 'eco' },
    { href: '/cup', key: 'cup', icon: Trophy, group: 'eco' },
  ],
  angel: [
    { href: '/angels', key: 'angels', icon: Gem },
    { href: '/research', key: 'research', icon: FlaskConical },
    { href: '/cup', key: 'cup', icon: Trophy, group: 'eco' },
    { href: '/marketplace', key: 'marketplace', icon: Store, group: 'eco' },
  ],
  admin: [
    { href: '/admin', key: 'dashboard', icon: LayoutDashboard },
    { href: '/admin/mirror', key: 'mirror', icon: ScanFace },
    { href: '/research', key: 'research', icon: FlaskConical },
    { href: '/marketplace', key: 'marketplace', icon: Store, group: 'eco' },
    { href: '/cup', key: 'cup', icon: Trophy, group: 'eco' },
  ],
};

export const ROLE_HOME: Record<Role, string> = { participant: '/', ambassador: '/ambassador', angel: '/angels', admin: '/admin' };

/** Нижняя навигация на телефоне: до 4 пунктов + «Ещё». */
export function bottomNav(role: Role): NavItem[] {
  const items = role === 'participant' ? NAV.participant.filter((i) => ['/', '/mentor', '/passport', '/pitch'].includes(i.href)) : NAV[role].slice(0, 4);
  return [...items, { href: '/more', key: 'more', icon: Menu }];
}
