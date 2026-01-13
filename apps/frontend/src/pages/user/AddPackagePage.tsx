import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useCreatePackage } from '../../hooks/usePackages';
import { CourierProvider, COURIER_LABELS } from '@cargo/shared';

interface PackageFormData {
  externalTrackingNumber: string;
  courier: CourierProvider;
  description?: string;
  weight?: number;
}

const courierOptions = Object.entries(COURIER_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export default function AddPackagePage() {
  const navigate = useNavigate();
  const createMutation = useCreatePackage();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PackageFormData>({
    defaultValues: {
      courier: CourierProvider.SF_EXPRESS,
    },
  });

  const onSubmit = async (data: PackageFormData) => {
    try {
      await createMutation.mutateAsync({
        ...data,
        weight: data.weight ? Number(data.weight) : undefined,
      });
      toast.success('Package added successfully!');
      navigate('/packages');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add package');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        to="/packages"
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to packages
      </Link>

      <div className="card">
        <div className="card-header">
          <h1 className="text-xl font-bold text-gray-900">Add New Package</h1>
          <p className="text-sm text-gray-500 mt-1">
            Enter the tracking number from your China order
          </p>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Tracking Number"
              placeholder="e.g., SF1234567890"
              helperText="The tracking number from your courier (顺丰, 中通, etc.)"
              error={errors.externalTrackingNumber?.message}
              {...register('externalTrackingNumber', {
                required: 'Tracking number is required',
                minLength: {
                  value: 8,
                  message: 'Tracking number must be at least 8 characters',
                },
                maxLength: {
                  value: 30,
                  message: 'Tracking number must be at most 30 characters',
                },
              })}
            />

            <Select
              label="Courier"
              options={courierOptions}
              error={errors.courier?.message}
              {...register('courier', {
                required: 'Courier is required',
              })}
            />

            <Input
              label="Description (optional)"
              placeholder="e.g., Winter jacket from Taobao"
              helperText="Add a description to help identify your package"
              {...register('description')}
            />

            <Input
              label="Weight (optional)"
              type="number"
              step="0.1"
              placeholder="e.g., 1.5"
              helperText="Weight in kilograms (if known)"
              {...register('weight', {
                min: {
                  value: 0,
                  message: 'Weight must be positive',
                },
              })}
            />

            <div className="flex gap-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/packages')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={createMutation.isPending}
              >
                Add Package
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Help Card */}
      <div className="card">
        <div className="card-body">
          <h3 className="font-semibold text-gray-900 mb-2">💡 Tips</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• Find the tracking number in your order confirmation</li>
            <li>• Different couriers have different tracking number formats</li>
            <li>• We'll track your package until it arrives at our warehouse</li>
            <li>• After arrival, we'll consolidate it with other packages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
