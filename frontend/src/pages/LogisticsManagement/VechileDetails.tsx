// src/pages/logistics/VehicleDetails.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import OperationsManagerLayout from '../../components/OperationsManagerLayout';
import {
  Truck, ArrowLeft, Edit3, Save, X, Calendar, Gauge, Wrench, DollarSign,
  MapPin, Activity, CheckCircle, AlertTriangle, XCircle as XCircleIcon,
  Clock, Plus, Trash2, AlertCircle, Loader,
} from 'lucide-react';

interface ServiceRecord {
  date: string;
  description: string;
  cost: number;
  mileage: number;
  serviceCenter: string;
  nextServiceDue?: string;
}

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  year: number;
  capacityKg: number;
  licensePlate: string;
  status: 'available' | 'in_service' | 'out_of_service';
  currentDriver?: string;
  driverAssignedDate?: string;
  serviceRecords: ServiceRecord[];
  createdAt: string;
  updatedAt: string;
}

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: { 'Content-Type': 'application/json' },
});

const formatCurrency = (amount: number) => `LKR ${Number(amount).toLocaleString()}`;

const DeleteConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}> = ({ isOpen, onClose, onConfirm, isDeleting }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => !isDeleting && onClose()} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-red-100 rounded-full"><AlertCircle className="h-6 w-6 text-red-600" /></div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Delete Service Record</h3>
            <p className="text-sm text-gray-600 mt-1">Are you sure?</p>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
          <p className="text-sm text-red-700"><strong>Warning:</strong> This cannot be undone.</p>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} disabled={isDeleting} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50">Cancel</button>
          <button onClick={onConfirm} disabled={isDeleting} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-50 flex items-center gap-2">
            {isDeleting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Deleting...</span></> : <><Trash2 className="h-4 w-4" /><span>Delete</span></>}
          </button>
        </div>
      </div>
    </div>
  );
};

const ServiceFormModal: React.FC<{ vehicle: Vehicle; onClose: () => void; onSaved: (updated: Vehicle) => void; }> = ({ vehicle, onClose, onSaved }) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [nextServiceDue, setNextServiceDue] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [mileage, setMileage] = useState('');
  const [serviceCenter, setServiceCenter] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!description.trim()) e.description = 'Required';
    if (!cost || Number(cost) <= 0) e.cost = 'Must be > 0';
    if (!mileage || Number(mileage) < 0) e.mileage = 'Must be ≥ 0';
    if (!serviceCenter.trim()) e.serviceCenter = 'Required';
    if (!date) e.date = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const record: ServiceRecord = { date: new Date(date).toISOString(), description: description.trim(), cost: Number(cost), mileage: Number(mileage), serviceCenter: serviceCenter.trim(), nextServiceDue: nextServiceDue ? new Date(nextServiceDue).toISOString() : undefined };
      const res = await api.put<Vehicle>(`/vehicle/${vehicle._id}`, { serviceRecords: [...vehicle.serviceRecords, record] });
      onSaved(res.data);
      onClose();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={() => !saving && onClose()} />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg"><Wrench className="h-6 w-6 text-green-600" /></div>
            <h3 className="text-xl font-bold">Add Service Record</h3>
          </div>
          <button onClick={() => !saving && onClose()} disabled={saving} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Service Date *</span>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className={`w-full pl-10 pr-3 py-2 border rounded-lg ${errors.date ? 'border-red-500' : 'border-gray-300'}`} />
              </div>
              {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date}</p>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Next Service Due</span>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="date" value={nextServiceDue} onChange={e => setNextServiceDue(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg" />
              </div>
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Description *</span>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className={`w-full mt-1 px-4 py-3 border rounded-lg resize-none ${errors.description ? 'border-red-500' : 'border-gray-300'}`} />
              {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Cost (LKR) *</span>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="number" min="0" step="0.01" value={cost} onChange={e => setCost(e.target.value)} className={`w-full pl-10 pr-3 py-2 border rounded-lg ${errors.cost ? 'border-red-500' : 'border-gray-300'}`} />
              </div>
              {errors.cost && <p className="text-xs text-red-600 mt-1">{errors.cost}</p>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Mileage (km) *</span>
              <div className="relative mt-1">
                <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="number" min="0" value={mileage} onChange={e => setMileage(e.target.value)} className={`w-full pl-10 pr-3 py-2 border rounded-lg ${errors.mileage ? 'border-red-500' : 'border-gray-300'}`} />
              </div>
              {errors.mileage && <p className="text-xs text-red-600 mt-1">{errors.mileage}</p>}
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-gray-700">Service Center *</span>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="text" value={serviceCenter} onChange={e => setServiceCenter(e.target.value)} className={`w-full pl-10 pr-3 py-2 border rounded-lg ${errors.serviceCenter ? 'border-red-500' : 'border-gray-300'}`} />
              </div>
              {errors.serviceCenter && <p className="text-xs text-red-600 mt-1">{errors.serviceCenter}</p>}
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => !saving && onClose()} disabled={saving} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50 flex items-center gap-2">
              {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving...</span></> : <><Save className="h-4 w-4" /><span>Add</span></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const VehicleDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [editedVehicle, setEditedVehicle] = useState<Vehicle | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; index: number | null; isDeleting: boolean }>({ isOpen: false, index: null, isDeleting: false });

  useEffect(() => { if (id) fetchVehicle(); }, [id]);

  const fetchVehicle = async () => {
    setLoading(true);
    try {
      const res = await api.get<Vehicle>(`/vehicle/${id}`);
      setVehicle(res.data);
      setEditedVehicle(res.data);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to load vehicle');
      navigate('/logistics/vehicle');
    } finally {
      setLoading(false);
    }
  };

  const totalServiceCost = useMemo(() => editedVehicle?.serviceRecords.reduce((s, r) => s + Number(r.cost || 0), 0) || 0, [editedVehicle]);
  const lastService = useMemo(() => editedVehicle?.serviceRecords.length ? [...editedVehicle.serviceRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] : null, [editedVehicle]);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, any> = {
      available: { icon: CheckCircle, text: 'Available', bg: 'bg-green-50', txt: 'text-green-700', border: 'border-green-300' },
      in_service: { icon: Activity, text: 'In Service', bg: 'bg-blue-50', txt: 'text-blue-700', border: 'border-blue-300' },
      out_of_service: { icon: XCircleIcon, text: 'Maintenance', bg: 'bg-orange-50', txt: 'text-orange-700', border: 'border-orange-300' },
    };
    return badges[status] || { icon: AlertTriangle, text: 'Unknown', bg: 'bg-gray-50', txt: 'text-gray-700', border: 'border-gray-300' };
  };

  const handleSave = async () => {
    if (!editedVehicle) return;
    setSaving(true);
    try {
      const res = await api.put<Vehicle>(`/vehicle/${editedVehicle._id}`, { make: editedVehicle.make, model: editedVehicle.model, year: editedVehicle.year, capacityKg: editedVehicle.capacityKg, licensePlate: editedVehicle.licensePlate, status: editedVehicle.status });
      setVehicle(res.data);
      setEditedVehicle(res.data);
      setIsEditing(false);
      alert('Updated!');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async () => {
    if (deleteModal.index === null || !editedVehicle) return;
    setDeleteModal(p => ({ ...p, isDeleting: true }));
    try {
      const updated = editedVehicle.serviceRecords.filter((_, i) => i !== deleteModal.index);
      const res = await api.put<Vehicle>(`/vehicle/${editedVehicle._id}`, { serviceRecords: updated });
      setVehicle(res.data);
      setEditedVehicle(res.data);
      setDeleteModal({ isOpen: false, index: null, isDeleting: false });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete');
      setDeleteModal(p => ({ ...p, isDeleting: false }));
    }
  };

  if (loading) return <OperationsManagerLayout><div className="flex flex-col items-center justify-center h-96"><Loader className="h-12 w-12 text-green-600 animate-spin mb-4" /><p className="text-gray-600">Loading...</p></div></OperationsManagerLayout>;
  if (!vehicle || !editedVehicle) return <OperationsManagerLayout><div className="flex flex-col items-center justify-center h-96"><AlertCircle className="h-12 w-12 text-red-600 mb-4" /><p className="text-red-600 font-medium">Vehicle not found</p><button onClick={() => navigate('/logistics/vehicles')} className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Back</button></div></OperationsManagerLayout>;

  const badge = getStatusBadge(editedVehicle.status);
  const StatusIcon = badge.icon;

  return (
    <OperationsManagerLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/logistics/vehicles')} className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"><ArrowLeft className="h-4 w-4" /><span>Back</span></button>
            <div><h1 className="text-3xl font-bold">{editedVehicle.make} {editedVehicle.model}</h1><p className="text-gray-600 font-mono">{editedVehicle.licensePlate}</p></div>
          </div>
          <div className="flex gap-3">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"><Edit3 className="h-4 w-4" /><span>Edit</span></button>
            ) : (
              <>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50">
                  {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving...</span></> : <><Save className="h-4 w-4" /><span>Save</span></>}
                </button>
                <button onClick={() => { setEditedVehicle(vehicle); setIsEditing(false); }} className="flex items-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg"><X className="h-4 w-4" /><span>Cancel</span></button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b">
                <div className="p-4 bg-green-50 rounded-xl"><Truck className="h-10 w-10 text-green-600" /></div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">Vehicle Information</h2>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${badge.bg} ${badge.txt} ${badge.border}`}>
                    <StatusIcon className="h-5 w-5" /><span className="font-medium uppercase text-sm">{badge.text}</span>
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { label: 'Make', key: 'make', value: editedVehicle.make },
                  { label: 'Model', key: 'model', value: editedVehicle.model },
                  { label: 'Year', key: 'year', value: editedVehicle.year, type: 'number' },
                  { label: 'Capacity', key: 'capacityKg', value: editedVehicle.capacityKg, type: 'number', display: `${editedVehicle.capacityKg.toLocaleString()} kg` },
                  { label: 'License Plate', key: 'licensePlate', value: editedVehicle.licensePlate, mono: true },
                  { label: 'Status', key: 'status', value: editedVehicle.status, select: true }
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{f.label}</label>
                    {isEditing ? (
                      f.select ? (
                        <select value={editedVehicle.status} onChange={e => setEditedVehicle({ ...editedVehicle, status: e.target.value as any })} className="w-full px-4 py-3 border rounded-lg">
                          <option value="available">Available</option>
                          <option value="in_service">In Service</option>
                          <option value="out_of_service">Out of Service</option>
                        </select>
                      ) : (
                        <input type={f.type || 'text'} value={f.value} onChange={e => setEditedVehicle({ ...editedVehicle, [f.key]: f.type === 'number' ? parseInt(e.target.value) || f.value : e.target.value })} className={`w-full px-4 py-3 border rounded-lg ${f.mono ? 'font-mono' : ''}`} />
                      )
                    ) : (
                      <div className={`px-4 py-3 bg-gray-50 rounded-lg ${f.mono ? 'font-mono' : ''}`}>{f.display || f.value}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Service History</h3>
                <button onClick={() => setShowServiceForm(true)} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"><Plus className="h-4 w-4" /><span>Add</span></button>
              </div>
              {editedVehicle.serviceRecords.length > 0 ? (
                <div className="space-y-4">
                  {[...editedVehicle.serviceRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((r, i) => (
                    <div key={i} className="group border rounded-xl p-4 hover:shadow-sm hover:border-gray-300 transition">
                      <div className="flex justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-2">{r.description}</h4>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1"><Calendar className="h-4 w-4" /><span>{new Date(r.date).toLocaleDateString()}</span></div>
                            <div className="flex items-center gap-1"><Gauge className="h-4 w-4" /><span>{r.mileage.toLocaleString()} km</span></div>
                            <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /><span>{r.serviceCenter}</span></div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">{formatCurrency(r.cost)}</div>
                            {r.nextServiceDue && <div className="text-xs text-gray-500">Next: {new Date(r.nextServiceDue).toLocaleDateString()}</div>}
                          </div>
                          <button onClick={() => setDeleteModal({ isOpen: true, index: i, isDeleting: false })} className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Wrench className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-600 mb-2">No Service Records</h4>
                  <button onClick={() => setShowServiceForm(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg mt-4"><Plus className="h-4 w-4" /><span>Add First</span></button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg"><DollarSign className="h-5 w-5 text-green-600" /></div>
                    <div><div className="text-sm text-gray-600">Total Cost</div><div className="text-lg font-bold text-green-600">{formatCurrency(totalServiceCost)}</div></div>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg"><Wrench className="h-5 w-5 text-blue-600" /></div>
                    <div><div className="text-sm text-gray-600">Records</div><div className="text-lg font-bold text-blue-600">{editedVehicle.serviceRecords.length}</div></div>
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg"><Gauge className="h-5 w-5 text-purple-600" /></div>
                    <div><div className="text-sm text-gray-600">Capacity</div><div className="text-lg font-bold text-purple-600">{(editedVehicle.capacityKg / 1000).toFixed(1)}T</div></div>
                  </div>
                </div>
              </div>
            </div>

            {lastService && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4">Last Service</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3"><Clock className="h-4 w-4 text-gray-500" /><span className="text-sm text-gray-600">{new Date(lastService.date).toLocaleDateString()}</span></div>
                  <div className="flex items-center gap-3"><Wrench className="h-4 w-4 text-gray-500" /><span className="text-sm text-gray-600">{lastService.description}</span></div>
                  <div className="flex items-center gap-3"><DollarSign className="h-4 w-4 text-gray-500" /><span className="text-sm text-gray-600">{formatCurrency(lastService.cost)}</span></div>
                  {lastService.nextServiceDue && <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"><div className="text-sm text-yellow-800"><strong>Next:</strong> {new Date(lastService.nextServiceDue).toLocaleDateString()}</div></div>}
                </div>
              </div>
            )}
          </div>
        </div>

        <DeleteConfirmationModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, index: null, isDeleting: false })} onConfirm={handleDeleteService} isDeleting={deleteModal.isDeleting} />
        {showServiceForm && <ServiceFormModal vehicle={editedVehicle} onClose={() => setShowServiceForm(false)} onSaved={v => { setVehicle(v); setEditedVehicle(v); }} />}
      </div>
    </OperationsManagerLayout>
  );
};

export default VehicleDetails;