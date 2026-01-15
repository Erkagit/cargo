import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

export class AnnouncementService {
  async createAnnouncement(data: Prisma.AnnouncementCreateInput) {
    // If setting as active, maybe deactivate others if we only want one active?
    // But for now, let's just create it. The frontend can pick the latest active one.
    return prisma.announcement.create({
      data,
    });
  }

  async getLatestAnnouncement() {
    return prisma.announcement.findFirst({
      where: {
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getAllAnnouncements() {
    return prisma.announcement.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateAnnouncement(id: string, data: Prisma.AnnouncementUpdateInput) {
    return prisma.announcement.update({
      where: { id },
      data,
    });
  }

  async deleteAnnouncement(id: string) {
    return prisma.announcement.delete({
      where: { id },
    });
  }
}

export const announcementService = new AnnouncementService();
