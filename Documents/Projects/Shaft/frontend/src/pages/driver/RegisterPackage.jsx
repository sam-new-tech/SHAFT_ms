import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPackage } from '../../api/packages';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { ArrowLeft, User, MapPin, CreditCard, Package as PackageIcon } from 'lucide-react';

export default function RegisterPackage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    sender_name: '',
    sender_location: '',
    sender_contact: '',
    recipient_name: '',
    delivery_address: '',
    payment_status: 'paid',
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (form.sender_name.length < 2) e.sender_name = 'Required (min 2 chars)';
    if (!form.sender_location.trim()) e.sender_location = 'Required';
    if (form.recipient_name.length < 2) e.recipient_name = 'Required';
    if (form.delivery_address.length < 10) e.delivery_address = 'Min 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const pkg = await createPackage(form);
      toast(`Package ${pkg.code} successfully registered`, 'success');
      navigate(`/driver/packages/${pkg.id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white border border-border hover:bg-slate-50 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <span className="font-mono text-sm font-bold text-text-muted uppercase tracking-widest">New Shipment</span>
      </div>

      <PageHeader
        title="Register shipment"
        badge="Inbound"
        subtitle="Capture accurate sender and recipient details to ensure smooth delivery."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card 
            title={
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                  <User size={14} />
                </div>
                Sender Details
              </div>
            }
          >
            <div className="space-y-4">
              <Input label="Full Name" value={form.sender_name} onChange={(e) => set('sender_name', e.target.value)} error={errors.sender_name} placeholder="e.g. Alice Mutoni" />
              <Input label="Location / Branch" value={form.sender_location} onChange={(e) => set('sender_location', e.target.value)} error={errors.sender_location} placeholder="Current pickup location" />
              <Input label="Contact Number (Optional)" value={form.sender_contact} onChange={(e) => set('sender_contact', e.target.value)} placeholder="+250 ..." />
            </div>
          </Card>

          <Card 
            title={
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <MapPin size={14} />
                </div>
                Recipient Details
              </div>
            }
          >
            <div className="space-y-4">
              <Input label="Full Name" value={form.recipient_name} onChange={(e) => set('recipient_name', e.target.value)} error={errors.recipient_name} placeholder="e.g. Bob Nkusi" />
              <Input label="Delivery Address" value={form.delivery_address} onChange={(e) => set('delivery_address', e.target.value)} error={errors.delivery_address} placeholder="Full destination address" />
            </div>
          </Card>
        </div>

        <Card 
          title={
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <CreditCard size={14} />
              </div>
              Billing & Identity
            </div>
          }
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <Select label="Payment Status" value={form.payment_status} onChange={(e) => set('payment_status', e.target.value)}>
              <option value="paid">Prepaid (Full)</option>
              <option value="unpaid">Unpaid</option>
              <option value="cod">Cash on Delivery</option>
            </Select>
            <div>
               <label className="mb-2 block text-[13px] font-semibold text-navy/80 tracking-tight">Shipment ID</label>
               <div className="h-11 flex items-center px-4 rounded-xl border border-dashed border-border bg-slate-50 text-text-muted text-sm font-mono italic">
                 Will be auto-generated on save
               </div>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Discard</Button>
          <Button type="submit" size="lg" disabled={loading} className="px-10">
            {loading ? 'Processing...' : 'Confirm & Register'}
          </Button>
        </div>
      </form>
    </div>
  );
}
