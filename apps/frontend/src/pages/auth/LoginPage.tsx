import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useLogin } from '../../hooks/useAuth';

interface LoginFormData {
  phone: string;
  password: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  
  // Get redirect path or default to dashboard
  const from = (location.state as any)?.from?.pathname || '/dashboard';
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation.mutateAsync(data);
      toast.success('Тавтай морил!');
      navigate(from, { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Нэвтрэх амжилтгүй');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">
        Нэвтрэх
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
          })}
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={loginMutation.isPending}
        >
          Нэвтрэх
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-500">
        Бүртгэлгүй юу?{' '}
        <Link to="/register" className="text-primary-600 hover:text-primary-500 font-medium">
          Бүртгүүлэх
        </Link>
      </p>
    </div>
  );
}
