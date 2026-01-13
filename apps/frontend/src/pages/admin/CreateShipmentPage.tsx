import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Package, Search, Truck } from 'lucide-react';
import { useCreateShipment, useWarehousePackages } from '../../hooks/useAdmin';
import { Button, Input, PageLoader } from '../../components/ui';
import { ShippingRoute, ROUTE_LABELS } from '@cargo/shared';

const createShipmentSchema = z.object({
  truckCode: z.string().min(1, 'Truck code is required'),
  route: z.nativeEnum(ShippingRoute),
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  estimatedArrival: z.string().optional(),
  notes: z.string().optional(),
});

type CreateShipmentForm = z.infer<typeof createShipmentSchema>;

export default function CreateShipmentPage() {
  const navigate = useNavigate();
  const createShipment = useCreateShipment();
  const { data: warehouseData, isLoading: loadingPackages } = useWarehousePackages();
  
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateShipmentForm>({
    resolver: zodResolver(createShipmentSchema),
    defaultValues: {
      route: ShippingRoute.GUANGZHOU_ULAANBAATAR,
    },
  });

  const filteredPackages = useMemo(() => {
    if (!warehouseData?.data) return [];
    return warehouseData.data.filter(
      (pkg) =>
        pkg.externalTrackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [warehouseData, searchTerm]);

  const togglePackage = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId)
        ? prev.filter((id) => id !== packageId)
        : [...prev, packageId]
    );
  };

  const selectAll = () => {
    if (!filteredPackages) return;
    const allIds = filteredPackages.map((pkg) => pkg.id);
    setSelectedPackages(allIds);
  };

  const clearSelection = () => {
    setSelectedPackages([]);
  };

  const onSubmit = async (data: CreateShipmentForm) => {
    try {
      await createShipment.mutateAsync({
        ...data,
        packageIds: selectedPackages,
        estimatedArrival: data.estimatedArrival ? new Date(data.estimatedArrival) : undefined,
      } as any);
      toast.success('Shipment created successfully');
      navigate('/admin/shipments');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create shipment');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/shipments')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Master Shipment</h1>
          <p className="text-gray-500">Create a new truck shipment and assign packages</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shipment Details */}
        <div className="card">
          <div className="card-body">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-gray-600" />
              Shipment Details
            </h2>
            
            <div className="space-y-4">
              <Input
                label="Truck Code"
                placeholder="e.g., MN-2024-001"
                error={errors.truckCode?.message}
                {...register('truckCode')}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route
                </label>
                <select
                  className="input w-full"
                  {...register('route')}
                >
                  {Object.entries(ROUTE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                {errors.route && (
                  <p className="text-sm text-red-500 mt-1">{errors.route.message}</p>
                )}
              </div>

              <Input
                label="Driver Name"
                placeholder="Driver's full name"
                error={errors.driverName?.message}
                {...register('driverName')}
              />

              <Input
                label="Driver Phone"
                placeholder="+976 ..."
                error={errors.driverPhone?.message}
                {...register('driverPhone')}
              />

              <Input
                label="Estimated Arrival"
                type="date"
                error={errors.estimatedArrival?.message}
                {...register('estimatedArrival')}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  className="input w-full"
                  rows={3}
                  placeholder="Additional notes about this shipment"
                  {...register('notes')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Package Selection */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-gray-600" />
                Select Packages
              </h2>
              <span className="text-sm text-gray-500">
                {selectedPackages.length} selected
              </span>
            </div>

            {/* Search and Actions */}
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search packages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input w-full pl-10"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={selectAll}
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelection}
              >
                Clear
              </Button>
            </div>

            {/* Package List */}
            {loadingPackages ? (
              <PageLoader />
            ) : filteredPackages.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No packages in warehouse</p>
              </div>
            ) : (
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {filteredPackages.map((pkg) => (
                  <label
                    key={pkg.id}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedPackages.includes(pkg.id)
                        ? 'bg-cargo-50 border-cargo-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPackages.includes(pkg.id)}
                      onChange={() => togglePackage(pkg.id)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${
                      selectedPackages.includes(pkg.id)
                        ? 'bg-cargo-600 border-cargo-600'
                        : 'border-gray-300'
                    }`}>
                      {selectedPackages.includes(pkg.id) && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {pkg.externalTrackingNumber}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {pkg.description || 'No description'}
                      </p>
                    </div>
                    {pkg.weight && (
                      <span className="text-sm text-gray-400 ml-2">
                        {pkg.weight} kg
                      </span>
                    )}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="lg:col-span-2 flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/admin/shipments')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Create Shipment
          </Button>
        </div>
      </form>
    </div>
  );
}
