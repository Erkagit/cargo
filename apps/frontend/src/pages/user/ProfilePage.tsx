import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../stores/auth.store';
import { useUpdateProfile, useChangePassword } from '../../hooks/useAuth';

interface ProfileFormData {
  name: string;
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
      name: user?.name || '',
    },
  });

  const passwordForm = useForm<PasswordFormData>();

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      await updateProfileMutation.mutateAsync(data);
      toast.success('Мэдээлэл хадгалагдлаа');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Алдаа гарлаа');
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Нууц үг таарахгүй байна');
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Нууц үг амжилттай солигдлоо');
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Алдаа гарлаа');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Тохиргоо</h1>
        <p className="text-gray-500">Бүртгэлийн мэдээлэл</p>
      </div>

      {/* Account Info */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Хэрэглэгчийн мэдээлэл</h2>
        </div>
        <div className="card-body">
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Утасны дугаар</label>
              <p className="text-lg font-medium text-gray-900">{user?.phone}</p>
            </div>
            
            <Input
              label="Нэр"
              placeholder="Таны нэр"
              {...profileForm.register('name')}
              error={profileForm.formState.errors.name?.message}
            />

            <Button
              type="submit"
              isLoading={updateProfileMutation.isPending}
            >
              Хадгалах
            </Button>
          </form>
        </div>
      </div>

      {/* Password Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Нууц үг солих</h2>
        </div>
        <div className="card-body">
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <Input
              label="Одоогийн нууц үг"
              type="password"
              {...passwordForm.register('currentPassword', {
                required: 'Одоогийн нууц үг оруулна уу',
              })}
              error={passwordForm.formState.errors.currentPassword?.message}
            />

            <Input
              label="Шинэ нууц үг"
              type="password"
              {...passwordForm.register('newPassword', {
                required: 'Шинэ нууц үг оруулна уу',
                minLength: {
                  value: 8,
                  message: 'Нууц үг хамгийн багадаа 8 тэмдэгт байх ёстой',
                },
              })}
              error={passwordForm.formState.errors.newPassword?.message}
            />

            <Input
              label="Шинэ нууц үг давтах"
              type="password"
              {...passwordForm.register('confirmPassword', {
                required: 'Нууц үгээ давтан оруулна уу',
              })}
              error={passwordForm.formState.errors.confirmPassword?.message}
            />

            <Button
              type="submit"
              isLoading={changePasswordMutation.isPending}
            >
              Нууц үг солих
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
