import { Link } from 'react-router-dom';
import { 
  Truck, 
  Package, 
  MapPin, 
  Clock, 
  Shield, 
  Phone,
  Mail,
  CheckCircle,
  ArrowRight,
  Globe,
  Warehouse,
  Users,
  Search
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useLatestAnnouncement } from '../hooks';
import { Megaphone } from 'lucide-react';
import { PublicTrackingSearch } from '../components/tracking/PublicTrackingSearch';

const features = [
  {
    icon: Package,
    title: 'Хялбар Бүртгэл',
    description: 'Taobao, 1688, Tmall захиалгын tracking дугаараа оруулаад л хангалттай',
  },
  {
    icon: Warehouse,
    title: 'Хятад дахь Агуулах',
    description: 'Бид Гуанжоу хотод агуулахтай. Таны бараа ирмэгц хүлээн авна',
  },
  {
    icon: Truck,
    title: 'Найдвартай Тээвэр',
    description: 'Долоо хоног бүр тогтмол тээврийн хуваарь. Замын явцыг бодит цагт хянах боломж',
  },
  {
    icon: Shield,
    title: 'Аюулгүй Хүргэлт',
    description: 'Бараа бүтээгдэхүүнийг даатгалтай, баталгаатай хүргэнэ',
  },
];

const steps = [
  {
    step: 1,
    title: 'Бүртгүүлэх',
    description: 'Манай системд бүртгүүлж, хэрэглэгчийн эрхтэй болно',
  },
  {
    step: 2,
    title: 'Tracking оруулах',
    description: 'Хятадаас захиалсан барааны tracking дугаараа оруулна',
  },
  {
    step: 3,
    title: 'Агуулахад хүлээн авах',
    description: 'Таны бараа манай Хятад дахь агуулахад ирнэ',
  },
  {
    step: 4,
    title: 'Монгол руу тээвэрлэх',
    description: 'Бараануудыг нэгтгэн ачааны машинаар тээвэрлэнэ',
  },
  {
    step: 5,
    title: 'Хүлээн авах',
    description: 'Улаанбаатар дахь салбараасаа бараагаа авна',
  },
];

export default function LandingPage() {
  const { data: announcement } = useLatestAnnouncement();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Truck className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">CargoZ</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#track" className="text-gray-600 hover:text-primary-600">Бараа хайх</a>
              <a href="#features" className="text-gray-600 hover:text-primary-600">Үйлчилгээ</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-primary-600">Хэрхэн ажилладаг</a>
              <a href="#contact" className="text-gray-600 hover:text-primary-600">Холбоо барих</a>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost">Нэвтрэх</Button>
              </Link>
              <Link to="/register">
                <Button>Бүртгүүлэх</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 rounded-full text-white/90 text-sm mb-6">
                <Globe className="w-4 h-4 mr-2" />
                Хятад → Монгол тээврийн үйлчилгээ
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                Хятадаас Монгол руу
                <span className="block text-primary-200">Хурдан & Найдвартай</span>
              </h1>
              <p className="text-xl text-primary-100 mb-8 max-w-xl">
                Taobao, 1688, Tmall зэрэг сайтуудаас захиалсан барааг 
                шууд агуулахад хүлээн авч, Улаанбаатар хүртэл хүргэнэ.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/register">
                  <Button size="lg" className="w-full sm:w-auto !bg-white !text-primary-700 hover:!bg-gray-100">
                    Үнэгүй бүртгүүлэх
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button size="lg" variant="ghost" className="w-full sm:w-auto text-white border-white/30 hover:bg-white/10">
                    Дэлгэрэнгүй
                  </Button>
                </a>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute -inset-4 bg-white/10 rounded-3xl blur-xl" />
                <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                  {announcement ? (
                    <div className="space-y-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                          <Megaphone className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white leading-tight">
                          {announcement.title}
                        </h3>
                      </div>
                      <div className="text-white/90 whitespace-pre-wrap leading-relaxed font-medium text-lg min-h-[160px]">
                        {announcement.content}
                      </div>
                      <div className="pt-4 text-white/60 text-sm border-t border-white/10">
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Route visualization */}
                      <div className="flex items-center justify-between">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                            <span className="text-2xl">🇨🇳</span>
                          </div>
                          <p className="text-white font-medium">Хятад</p>
                          <p className="text-primary-200 text-sm">Гуанжоу</p>
                        </div>
                        <div className="flex-1 mx-4">
                          <div className="relative">
                            <div className="border-t-2 border-dashed border-white/40" />
                            <Truck className="w-8 h-8 text-white absolute left-1/2 -translate-x-1/2 -top-4 bg-primary-600 rounded-full p-1" />
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                            <span className="text-2xl">🇲🇳</span>
                          </div>
                          <p className="text-white font-medium">Монгол</p>
                          <p className="text-primary-200 text-sm">Улаанбаатар</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">7</p>
                          <p className="text-primary-200 text-xs">хоногт хүргэнэ</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">24/7</p>
                          <p className="text-primary-200 text-xs">Tracking</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">₮5k</p>
                          <p className="text-primary-200 text-xs">кг тутамд</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      {/* Public Tracking Section */}
      <section id="track" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center px-4 py-2 bg-primary-100 rounded-full text-primary-700 text-sm font-medium mb-4">
              <Search className="w-4 h-4 mr-2" />
              Бүртгэлгүйгээр шалгах боломжтой
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Бараагаа хайх
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tracking дугаараа оруулаад барааны байршлыг шууд мэдэх
            </p>
          </div>
          <PublicTrackingSearch />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Яагаад биднийг сонгох вэ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Бид таны бараа бүтээгдэхүүнийг хамгийн хурдан, найдвартай хүргэх зорилготой
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Хэрхэн ажилладаг вэ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Энгийн 5 алхамаар бараагаа хүлээн авна
            </p>
          </div>
          <div className="relative">
            {/* Connection line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-primary-300 -translate-y-1/2" />
            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-8">
              {steps.map((item) => (
                <div key={item.step} className="relative">
                  <div className="bg-gray-50 rounded-2xl p-6 shadow-md text-center relative z-10">
                    <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                      {item.step}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-center mt-12">
            <Link to="/register">
              <Button size="lg">
                Одоо эхлэх
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Холбоо барих</h2>
              <p className="text-gray-600 mb-8">
                Асуух зүйл байвал бидэнтэй холбогдоорой. Бид танд туслахад бэлэн!
              </p>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Утас</p>
                    <p className="font-medium text-gray-900">+976 9999-9999</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">И-мэйл</p>
                    <p className="font-medium text-gray-900">info@cargo.mn</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Хаяг</p>
                    <p className="font-medium text-gray-900">Улаанбаатар, Сүхбаатар дүүрэг</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Мессеж илгээх</h3>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Нэр</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Таны нэр"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">И-мэйл</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Мессеж</label>
                  <textarea
                    rows={4}
                    className="input"
                    placeholder="Таны мессеж..."
                  />
                </div>
                <Button type="button" className="w-full">
                  Илгээх
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-primary-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Truck className="w-8 h-8 text-white" />
                <span className="text-xl font-bold text-white">CargoZ</span>
              </div>
              <p className="text-primary-100 mb-4">
                Хятад → Монгол чиглэлийн найдвартай тээврийн үйлчилгээ. 
                Таны бараа бүтээгдэхүүнийг хурдан, аюулгүй хүргэнэ.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Холбоосууд</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="hover:text-white transition-colors">Үйлчилгээ</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">Хэрхэн ажилладаг</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Холбоо барих</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Хууль эрх зүй</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">Үйлчилгээний нөхцөл</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Нууцлалын бодлого</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center">
            <p className="text-primary-200">&copy; 2026 CargoZ. Бүх эрх хуулиар хамгаалагдсан.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
