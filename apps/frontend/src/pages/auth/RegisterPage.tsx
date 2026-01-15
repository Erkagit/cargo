import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useRegister } from '../../hooks/useAuth';

interface RegisterFormData {
  phone: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync({
        phone: data.phone,
        password: data.password,
      });
      toast.success('Бүртгэл амжилттай!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Бүртгэл амжилтгүй');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">
        Бүртгүүлэх
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Утасны дугаар"
          type="tel"
          placeholder="99001122"
          error={errors.phone?.message}
          {...register('phone', {
            required: 'Утасны дугаар оруулна уу',
            pattern: {
              value: /^[0-9]{8}$/,
              message: '8 оронтой дугаар оруулна уу',
            },
          })}
        />

        <Input
          label="Нууц үг"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password', {
            required: 'Нууц үг оруулна уу',
            minLength: {
              value: 6,
              message: 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой',
            },
          })}
        />

        <Input
          label="Нууц үг давтах"
          type="password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Нууц үгээ давтан оруулна уу',
            validate: (value) =>
              value === password || 'Нууц үг таарахгүй байна',
          })}
        />

        <Button
          type="submit"
          className="w-full"
          isLoading={registerMutation.isPending}
        >
          Бүртгүүлэх
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Бүртгэлтэй юу?{' '}
        <Link to="/login" className="text-primary-600 hover:text-primary-500 font-medium">
          Нэвтрэх
        </Link>
      </p>
    </div>
  );
}
