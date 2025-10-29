import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import UserModal from '@/components/users/UserModal';
import RoleModal from '@/components/users/RoleModal';
import { User, Role, UserStatus, listUsers, upsertUser, removeUser, setStatus, resetPassword, sendInvite, listRoles, upsertRole, removeRole } from '@/data/users';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type UFilters = { q: string; role: 'All' | string; status: 'All' | UserStatus };

export default function Users(){
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [uf, setUf] = useState<UFilters>({ q: '', role: 'All', status: 'All' });
  const [uModal, setUModal] = useState<User | null>(null);
  const [rModal, setRModal] = useState<Role | null>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  async function refresh(){ setUsers(await listUsers()); setRoles(await listRoles()); }
  useEffect(() => { (async () => refresh())(); }, []);

  const filtered = useMemo(() => {
    const q = uf.q.toLowerCase();
    return users.filter(u =>
      (uf.role === 'All' || u.role === uf.role) &&
      (uf.status === 'All' || u.status === uf.status) &&
      (q === '' || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  }, [users, uf]);

  const roleNames = useMemo(() => roles.map(r => r.id), [roles]);

  const cols = useMemo(() => ([
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
    { key: 'lastLogin', label: 'Last Login', render: (u: User) => u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '—' },
    { key: 'actions', label: 'Actions', render: (u: User) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={()=>setUModal(u)}>Edit</button>
        {u.status !== 'Suspended' && <button className="g-btn-ghost" onClick={async ()=>{ await setStatus(u.id, 'Suspended'); await refresh(); }}>Suspend</button>}
        {u.status !== 'Active' && <button className="g-btn-ghost" onClick={async ()=>{ await setStatus(u.id, 'Active'); await refresh(); }}>Activate</button>}
        <button className="g-btn-ghost" onClick={async ()=>{ const r = await resetPassword(u.id); addToast({ title: 'Reset', message: r.message }); }}>Reset PW</button>
        {u.status === 'Invited' && <button className="g-btn-ghost" onClick={async ()=>{ const r = await sendInvite(u.id); addToast({ title: 'Invite', message: r.message }); }}>Resend Invite</button>}
        <button className="g-btn-ghost" onClick={async ()=>{
          if (await confirm({ title: 'Delete user?', message: u.email, tone: 'danger', confirmText: 'Delete' })) {
            await removeUser(u.id); await refresh(); addToast({ title: 'Deleted', message: u.email });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  return (
    <div className="space-y-5">
      <SectionHeader title="Users & Roles" sub="Manage accounts, roles and permissions" />

      <Toolbar
        left={<div className="flex items-center gap-2">
          <input className="g-input" placeholder="Search name or email…" value={uf.q} onChange={(e)=>setUf(f=>({ ...f, q: e.target.value }))} />
          <select className="g-input" value={uf.role} onChange={(e)=>setUf(f=>({ ...f, role: e.target.value }))}>
            {['All', ...roleNames].map(r => <option key={r}>{r}</option>)}
          </select>
          <select className="g-input" value={uf.status} onChange={(e)=>setUf(f=>({ ...f, status: e.target.value as UFilters['status'] }))}>
            {['All','Active','Suspended','Invited'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-ghost" onClick={()=>setRModal({ id:'' as any, description:'', permissions:[], createdAt:new Date().toISOString(), updatedAt:new Date().toISOString() })}>New Role</button>
          <button className="g-btn-primary" onClick={()=>setUModal({} as User)}>New User</button>
        </div>}
      />

      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {/* Roles manager */}
      <div className="g-card">
        <div className="g-card-pad space-y-3">
          <div className="text-sm font-semibold">Roles</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {roles.map(r => (
              <div key={r.id} className="g-card">
                <div className="g-card-pad space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{r.id}</div>
                      <div className="text-[12px] g-muted truncate">{r.description || '—'}</div>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <button className="g-btn-ghost text-[12px]" onClick={()=>setRModal(r)}>Edit</button>
                      <button className="g-btn-ghost text-[12px]" onClick={async ()=>{
                        if (await confirm({ title: 'Delete role?', message: String(r.id), tone: 'danger', confirmText: 'Delete' })) {
                          await removeRole(r.id); await refresh(); addToast({ title: 'Role deleted', message: String(r.id) });
                        }
                      }}>Delete</button>
                    </div>
                  </div>
                  <div className="text-[11px] g-muted">Perms: {r.permissions.length}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {uModal && (
        <UserModal
          open={!!uModal}
          initial={uModal.id ? uModal : null}
          roles={roles}
          onClose={()=>setUModal(null)}
          onSave={async (u)=>{ await upsertUser(u); await refresh(); addToast({ title: 'Saved', message: u.email }); }}
        />
      )}

      {rModal && (
        <RoleModal
          open={!!rModal}
          initial={rModal.id ? rModal : null}
          onClose={()=>setRModal(null)}
          onSave={async (r)=>{ await upsertRole(r); await refresh(); addToast({ title: 'Role saved', message: String(r.id) }); }}
        />
      )}
    </div>
  );
}
