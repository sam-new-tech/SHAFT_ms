import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { listBranchDrivers } from '../../api/users';
import { useAuth } from '../../context/AuthContext';

export default function HandoffModal({ open, onClose, packageId, onSubmit, loading }) {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [toDriverId, setToDriverId] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (!open) return;
    listBranchDrivers()
      .then((list) => setDrivers(list.filter((d) => d.id !== user?.id)))
      .catch(() => setDrivers([]));
  }, [open, user?.id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      package_id: packageId,
      to_driver_id: parseInt(toDriverId, 10),
      location,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Hand Off Package"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!toDriverId || loading}>
            {loading ? 'Saving...' : 'Confirm Handoff'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Transfer to driver"
          value={toDriverId}
          onChange={(e) => setToDriverId(e.target.value)}
        >
          <option value="">Select driver...</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.full_name}
            </option>
          ))}
        </Select>
        <Input
          label="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Musanze Checkpoint"
        />
      </form>
    </Modal>
  );
}
