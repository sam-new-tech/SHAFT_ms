import { useState } from 'react';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { TRANSITIONS, STATUS_LABELS } from '../../utils/status';

export default function StatusModal({ open, onClose, pkg, onSubmit, loading }) {
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  const options = pkg ? TRANSITIONS[pkg.status] || [] : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ status, notes });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update Status"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!status || loading}>
            {loading ? 'Saving...' : 'Confirm'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="font-mono text-sm text-text-secondary">{pkg?.code}</p>
        <Select label="New status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Select...</option>
          {options.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add context..."
        />
      </form>
    </Modal>
  );
}
