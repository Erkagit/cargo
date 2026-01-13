import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../stores/auth.store';
import { useUpdateProfile, useChangePassword } from '../../hooks/useAuth';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  phone?: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ProfilePage() {
  const { user } = useAuthStore();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  const profileForm = useForm<ProfileFormData>({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  const passwordForm = useForm<PasswordFormData>();

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      await updateProfileMutation.mutateAsync(data);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully');
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-500">Manage your account information</p>
      </div>

      {/* Profile Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
        </div>
        <div className="card-body">
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                {...profileForm.register('firstName', {
                  required: 'First name is required',
                })}
                error={profileForm.formState.errors.firstName?.message}
              />
              <Input
                label="Last Name"
                {...profileForm.register('lastName', {
                  required: 'Last name is required',
                })}
                error={profileForm.formState.errors.lastName?.message}
              />
            </div>

            <Input
              label="Email"
              value={user?.email}
              disabled
              helperText="Email cannot be changed"
            />

            <Input
              label="Phone"
              type="tel"
              {...profileForm.register('phone')}
            />

            <Button
              type="submit"
              isLoading={updateProfileMutation.isPending}
            >
              Save Changes
            </Button>
          </form>
        </div>
      </div>

      {/* Password Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
        </div>
        <div className="card-body">
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              {...passwordForm.register('currentPassword', {
                required: 'Current password is required',
              })}
              error={passwordForm.formState.errors.currentPassword?.message}
            />

            <Input
              label="New Password"
              type="password"
              {...passwordForm.register('newPassword', {
                required: 'New password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
              error={passwordForm.formState.errors.newPassword?.message}
            />

            <Input
              label="Confirm New Password"
              type="password"
              {...passwordForm.register('confirmPassword', {
                required: 'Please confirm your password',
              })}
              error={passwordForm.formState.errors.confirmPassword?.message}
            />

            <Button
              type="submit"
              isLoading={changePasswordMutation.isPending}
            >
              Change Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
