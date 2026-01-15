import { useLatestAnnouncement } from '../../hooks';
import { Megaphone } from 'lucide-react';

export function AnnouncementBanner() {
  const { data: announcement, isLoading } = useLatestAnnouncement();

  if (isLoading || !announcement) {
    return null;
  }

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-gradient-to-r from-primary-50 to-white border border-primary-100 rounded-xl p-6 shadow-sm">
          <div className="flex items-start space-x-4">
            <div className="bg-white p-2 rounded-lg shadow-sm border border-primary-100">
              <Megaphone className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-2 text-lg">
                {announcement.title}
              </h3>
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed font-medium">
                {announcement.content}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
