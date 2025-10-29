export type UserStatus = 'Active' | 'Suspended' | 'Invited';
export type RoleId = 'Admin' | 'LabManager' | 'Technician' | 'Viewer' | (string & {});

export type Role = {
  id: RoleId;
  description?: string;
  permissions: string[]; // e.g., 'memos:read', 'results:approve'
  updatedAt: string;
  createdAt: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  sites?: string[]; // plant/site codes
  role: RoleId;
  status: UserStatus;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
};

const KEY_USERS = 'lims-users';
const KEY_ROLES = 'lims-roles';

const ALL_PERMS = [
  'dashboard:view',
  'calendar:view',
  'memos:read','memos:write','memos:approve','memos:delete',
  'results:read','results:write','results:approve','results:delete',
  'reports:read','reports:design',
  'reference:read','reference:write',
  'mix:read','mix:write','mix:approve',
  'analytics:view',
  'users:admin',
  'settings:admin',
  'diagnostics:view',
  'backup:manage',
  'audit:view',
];

function now(){ return new Date().toISOString(); }
export function rid(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

const SEED_ROLES: Role[] = [
  R('Admin','Full access (system administrators)', ALL_PERMS),
  R('LabManager','Approve results, manage mixes and reference data', [
    'dashboard:view','calendar:view','memos:read','memos:write','memos:approve',
    'results:read','results:write','results:approve',
    'reports:read','reports:design','reference:read','reference:write','mix:read','mix:write','mix:approve',
    'analytics:view','audit:view'
  ]),
  R('Technician','Create memos and enter results', [
    'dashboard:view','calendar:view','memos:read','memos:write',
    'results:read','results:write','reports:read','reference:read','mix:read','analytics:view'
  ]),
  R('Viewer','Read-only access for QA/Production', [
    'dashboard:view','calendar:view','memos:read','results:read','reports:read','reference:read','mix:read','analytics:view'
  ]),
];

const SEED_USERS: User[] = [
  U('Neel','neel@ubp.mu','Admin','Active',{ department:'Lab', sites:['TRI','STJ'] }),
  U('Lab Manager','lab.manager@ubp.mu','LabManager','Active',{ department:'Lab Admin', sites:['TRI'] }),
  U('Technician A','tech.a@ubp.mu','Technician','Invited',{}),
  U('QA Viewer','qa.viewer@ubp.mu','Viewer','Active',{ department:'QA' }),
];

function R(id: RoleId, description: string, permissions: string[]): Role {
  const t = now(); return { id, description, permissions, createdAt: t, updatedAt: t };
}
function U(name: string, email: string, role: RoleId, status: UserStatus, extra: Partial<User>): User {
  const t = now();
  return {
    id: rid(),
    name, email, role, status,
    phone: '', department: '', sites: [], lastLogin: undefined,
    createdAt: t, updatedAt: t,
    ...extra,
  };
}

function loadRoles(): Role[] {
  const raw = localStorage.getItem(KEY_ROLES);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(KEY_ROLES, JSON.stringify(SEED_ROLES));
  return SEED_ROLES;
}
function saveRoles(list: Role[]){ localStorage.setItem(KEY_ROLES, JSON.stringify(list.map(r => ({ ...r, updatedAt: now() })))); }

function loadUsers(): User[] {
  const raw = localStorage.getItem(KEY_USERS);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(KEY_USERS, JSON.stringify(SEED_USERS));
  return SEED_USERS;
}
function saveUsers(list: User[]){ localStorage.setItem(KEY_USERS, JSON.stringify(list.map(u => ({ ...u, updatedAt: now() })))); }

export async function listRoles(): Promise<Role[]> { await nap(); return loadRoles(); }
export async function upsertRole(role: Role) {
  const list = loadRoles();
  const i = list.findIndex(x => x.id === role.id);
  if (i >= 0) list[i] = { ...role, updatedAt: now() };
  else list.unshift({ ...role, createdAt: now(), updatedAt: now() });
  saveRoles(list);
}
export async function removeRole(id: RoleId) {
  const list = loadRoles().filter(r => r.id !== id);
  saveRoles(list);
  // reassign any users with this role to Viewer
  const UL = loadUsers().map(u => u.role === id ? { ...u, role: 'Viewer', updatedAt: now() } : u);
  saveUsers(UL);
}

export async function listUsers(): Promise<User[]> { await nap(); return loadUsers(); }
export async function upsertUser(u: User) {
  const list = loadUsers();
  const i = list.findIndex(x => x.id === u.id);
  if (i >= 0) list[i] = { ...u, updatedAt: now() };
  else list.unshift({ ...u, id: rid(), createdAt: now(), updatedAt: now() });
  saveUsers(list);
}
export async function removeUser(id: string) {
  const list = loadUsers().filter(u => u.id !== id);
  saveUsers(list);
}
export async function setStatus(id: string, status: UserStatus) {
  const list = loadUsers().map(u => u.id === id ? { ...u, status } : u);
  saveUsers(list);
}
export async function resetPassword(id: string): Promise<{ ok: boolean; message: string }>{ await nap(200); return { ok: true, message: 'Password reset email sent.' }; }
export async function sendInvite(id: string): Promise<{ ok: boolean; message: string }>{ await nap(200); return { ok: true, message: 'Invitation email sent.' }; }
export async function permissionsFor(roleId: RoleId): Promise<string[]>{ await nap(); const r = loadRoles().find(x => x.id === roleId); return r ? r.permissions : []; }
export function allPermissions(): string[]{ return ALL_PERMS.slice(); }

async function nap(ms=40){ return new Promise(r=>setTimeout(r,ms)); }

