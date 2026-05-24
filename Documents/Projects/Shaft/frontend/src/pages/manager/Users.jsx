import { useEffect, useState } from 'react';
import { listUsers, createUser, updateUser, deactivateUser } from '../../api/users';
import { listBranches } from '../../api/branches';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { Plus } from 'lucide-react';

const empty = { full_name: '', email: '', password: '', role: 'driver', branch_id: '' };

export default function ManagerUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([listUsers(), listBranches()])
      .then(([u, b]) => {
        setUsers(u);
        setBranches(b);
        if (b.length && !form.branch_id) setForm((f) => ({ ...f, branch_id: String(b[0].id) }));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditId(null);
    setForm({ ...empty, branch_id: String(branches[0]?.id || '') });
    setOpen(true);
  };

  const openEdit = (u) => {
    setEditId(u.id);
    setForm({
      full_name: u.full_name,
      email: u.email,
      password: '',
      role: u.role,
      branch_id: String(u.branch_id),
    });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {
        full_name: form.full_name,
        email: form.email,
        role: form.role,
        branch_id: parseInt(form.branch_id, 10),
      };
      if (form.password) body.password = form.password;
      if (editId) await updateUser(editId, body);
      else await createUser({ ...body, password: form.password });
      toast(editId ? 'User updated' : 'User created', 'success');
      setOpen(false);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try {
      await deactivateUser(id);
      toast('User deactivated', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Administration"
        title="Team management"
        subtitle="Provision user accounts, assign roles, and manage branch access."
        action={
          <Button onClick={openCreate} className="group">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> Add New User
          </Button>
        }
      />

      <Card padding={false}>
        {loading ? (
          <div className="p-8 space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-10 w-full bg-slate-50 animate-pulse rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-premium w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">System Role</th>
                  <th className="px-6 py-4">Branch Location</th>
                  <th className="px-6 py-4">Current Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {users.map((u) => (
                  <tr key={u.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent font-bold">
                          {u.full_name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-navy">{u.full_name}</p>
                          <p className="text-xs text-text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                        u.role === 'manager' ? 'bg-indigo-50 text-indigo-700' :
                        u.role === 'supervisor' ? 'bg-amber-50 text-amber-700' :
                        'bg-blue-50 text-blue-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-text-secondary font-medium">{u.branch_name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        <span className={`text-xs font-bold ${u.is_active ? 'text-emerald-700' : 'text-text-muted'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(u)}>Edit</Button>
                        {u.is_active && (
                          <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => handleDeactivate(u.id)}>
                            Deactivate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit User' : 'Add User'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label={editId ? 'New Password (optional)' : 'Password'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="driver">Driver</option>
            <option value="supervisor">Supervisor</option>
            <option value="manager">Manager</option>
          </Select>
          <Select label="Branch" value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </Select>
        </div>
      </Modal>
    </div>
  );
}
