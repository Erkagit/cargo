import React, { useState } from 'react';
import { useAnnouncements, useCreateAnnouncement, useDeleteAnnouncement, useUpdateAnnouncement } from '../../hooks';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/Loading';
import { Trash2, Plus, Pencil, X } from 'lucide-react';
import type { CreateAnnouncementInput, Announcement } from '@cargo/shared';

export default function AdminAnnouncementsPage() {
  const { data: announcements, isLoading } = useAnnouncements();
  const createMutation = useCreateAnnouncement();
  const deleteMutation = useDeleteAnnouncement();
  const updateMutation = useUpdateAnnouncement();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateAnnouncementInput>({ title: '', content: '', isActive: true });

  if (isLoading) return <LoadingSpinner />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync(formData);
    setIsCreating(false);
    setFormData({ title: '', content: '', isActive: true });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    await updateMutation.mutateAsync({ id: editingId, ...formData });
    setEditingId(null);
    setFormData({ title: '', content: '', isActive: true });
  };

  const startEditing = (announcement: Announcement) => {
    setEditingId(announcement.id);
    setFormData({ title: announcement.title, content: announcement.content, isActive: announcement.isActive });
    setIsCreating(false);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setFormData({ title: '', content: '', isActive: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Мэдэгдэлүүд</h1>
        <Button onClick={() => setIsCreating(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Шинэ мэдэгдэл
        </Button>
      </div>

      {isCreating && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
           <h2 className="text-lg font-medium mb-4">Шинэ мэдэгдэл үүсгэх</h2>
           <form onSubmit={handleSubmit} className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Гарчиг</label>
               <Input 
                 value={formData.title} 
                 onChange={(e) => setFormData({...formData, title: e.target.value})}
                 required
               />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Агуулга</label>
               <textarea 
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2 h-32"
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  required
               />
             </div>
             <div className="flex items-center space-x-2">
                <input 
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">Идэвхтэй (Landing page дээр харагдана)</label>
             </div>
             <div className="flex space-x-2 pt-2">
               <Button type="submit" isLoading={createMutation.isPending}>Хадгалах</Button>
               <Button variant="ghost" onClick={() => setIsCreating(false)} type="button">Болих</Button>
             </div>
           </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {announcements?.map((announcement) => (
            <li key={announcement.id} className="p-6 hover:bg-gray-50">
              {editingId === announcement.id ? (
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium text-gray-900">Мэдэгдэл засах</h2>
                    <Button variant="ghost" size="sm" onClick={cancelEditing} type="button">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Гарчиг</label>
                    <Input 
                      value={formData.title} 
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Агуулга</label>
                    <textarea 
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2 h-32"
                      value={formData.content}
                      onChange={(e) => setFormData({...formData, content: e.target.value})}
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox"
                      id={`isActive-${announcement.id}`}
                      checked={formData.isActive}
                      onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`isActive-${announcement.id}`} className="text-sm text-gray-700">Идэвхтэй</label>
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <Button type="submit" isLoading={updateMutation.isPending}>Хадгалах</Button>
                    <Button variant="ghost" onClick={cancelEditing} type="button">Болих</Button>
                  </div>
                </form>
              ) : (
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                     <div className="flex items-center space-x-2">
                       <h3 className="text-lg font-medium text-gray-900">{announcement.title}</h3>
                       {announcement.isActive ? (
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                           Идэвхтэй
                         </span>
                       ) : (
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                           Идэвхгүй
                         </span>
                       )}
                     </div>
                     <p className="mt-2 text-gray-600 whitespace-pre-wrap font-mono text-sm">{announcement.content}</p>
                     <p className="mt-2 text-xs text-gray-400">Үүсгэсэн: {new Date(announcement.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="ml-4 flex items-center space-x-2">
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => startEditing(announcement)}
                     >
                       <Pencil className="w-4 h-4" />
                     </Button>
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => updateMutation.mutate({ id: announcement.id, isActive: !announcement.isActive })}
                     >
                       {announcement.isActive ? 'Идэвхгүй болгох' : 'Идэвхжүүлэх'}
                     </Button>
                     <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => {
                          if (confirm('Та энэ мэдэгдлийг устгахдаа итгэлтэй байна уу?')) deleteMutation.mutate(announcement.id);
                        }}
                     >
                       <Trash2 className="w-4 h-4" />
                     </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {announcements?.length === 0 && (
            <li className="p-6 text-center text-gray-500">Мэдэгдэл байхгүй байна.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
