import { useEffect, useState } from 'react';
import { listBranches, createBranch, updateBranch } from '../../api/branches';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { Plus, MapPin } from 'lucide-react';

export default function ManagerBranches() {
  const { toast } = useToast();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', location: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    listBranches().then(setBranches).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditId(null);
    setForm({ name: '', location: '' });
    setOpen(true);
  };

  const openEdit = (b) => {
    setEditId(b.id);
    setForm({ name: b.name, location: b.location });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editId) await updateBranch(editId, form);
      else await createBranch(form);
      toast('Branch saved', 'success');
      setOpen(false);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Infrastructure"
        title="Branch locations"
        subtitle="Manage regional distribution centers and monitor local throughput."
        action={
          <Button onClick={openCreate} className="group">
            <Plus size={18} className="transition-transform group-hover:scale-110" /> Add New Branch
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((b) => (
            <Card
              key={b.id}
              title={b.name}
              action={
                <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>
                  Edit
                </Button>
              }
            >
              <p className="mb-6 text-sm font-medium text-text-secondary">
                <MapPin size={14} className="mr-1 inline text-text-muted" /> {b.location}
              </p>
              <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Staff</p>
                  <p className="text-xl font-display font-extrabold text-navy">{b.user_count}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Throughput</p>
                  <p className="text-xl font-display font-extrabold text-navy">{b.package_count}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit Branch' : 'Add Branch'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kigali Main Hub" />
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Country" />
        </div>
      </Modal>
    </div>
  );
}
