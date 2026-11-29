export type WorkspaceIconName =
  | 'dashboard'
  | 'events'
  | 'registrations'
  | 'payments'
  | 'verification'
  | 'business'
  | 'profile';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  href: string;
  icon: WorkspaceIconName;
  exact?: boolean;
}

export interface WorkspaceNavSection {
  id: string;
  title?: string;
  items: readonly WorkspaceNavItem[];
}