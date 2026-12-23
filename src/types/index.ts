export type Role = 'student' | 'teacher' | 'staff' | 'editor' | 'admin';
export type CollegeId = 'az' | 'kz';

/** Giriş etmiş istifadəçinin minimal auth məlumatı (Supabase Auth istifadəçisindən götürülür). */
export interface AuthUser {
  uid: string;
  email: string | null;
}

export interface UserProfile {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  isSuperAdmin?: boolean;
  identityLocked?: boolean;
  college?: CollegeId;
  interests?: string;
  createdAt?: string;
}

export type AnnouncementCategory = 'umumi' | 'tedris' | 'imtahan' | 'telebe-heyati' | 'praktika';

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: AnnouncementCategory;
  important: boolean;
  published: boolean;
  createdAt: string;
}

export type MaterialType = 'pdf' | 'doc' | 'ppt' | 'xls' | 'txt' | 'zip' | 'video' | 'link';

export interface Material {
  id: string;
  title: string;
  subject: string;
  author: string;
  description: string;
  url?: string;
  fileType: MaterialType;
  filePath?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  createdAt: string;
}

export type EventCategory = 'seminar' | 'konfrans' | 'goenullu' | 'tedris-xarici' | 'praktika';

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  location: string;
  startsAt: string;
  endsAt?: string;
  registrationOpen: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read';
  createdAt: string;
}

export interface PersonalNote {
  id: string;
  text: string;
  day: number;
  createdAt: string;
}

export type StoredNotificationKind = 'message' | 'reply' | 'message_read' | 'form' | 'system';
export interface NotificationPrefs { push: boolean; email: boolean; lang: 'az' | 'kk' | 'en' }

export interface NotificationItem {
  key: string;
  kind: 'announcement' | 'event' | StoredNotificationKind;
  title: string;
  text: string;
  href: string;
  date: string;
  read: boolean;
}

export interface MeetingItem {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt?: string | null;
  url: string;
  published: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  college?: 'az' | 'kz' | null;
  achievedOn: string;
  published: boolean;
  createdAt: string;
}

export interface CulturePost {
  id: string;
  title: string;
  body: string;
  category: 'values' | 'traditions' | 'student_life';
  college?: 'az' | 'kz' | null;
  published: boolean;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  kind: 'project' | 'competition';
  description: string;
  deadline: string;
  result: string;
  published: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  college?: 'az' | 'kz' | null;
  fullName: string;
  jobTitle: string;
  bio: string;
  /** Kartın bağlı olduğu hesab (profiles.id). Yalnız belə əməkdaşlara mesaj göndərmək olar. */
  profileId?: string;
  photoPath?: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  githubUrl?: string;
  telegramUrl?: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}

export type StaffMessageStatus = 'sent' | 'read';

/** İstifadəçi → konkret şöbə əməkdaşı müraciəti (chat deyil). Ad və qrup sahələri göndərilmə anının snapshot-ıdır; qonaqda senderId olmur. */
export interface StaffMessage {
  id: string;
  senderId?: string;
  recipientId: string;
  subject: string;
  message: string;
  status: StaffMessageStatus;
  createdAt: string;
  readAt?: string;
  senderName: string;
  senderGroup?: string;
  senderVerified: boolean;
  recipientName: string;
}

/** Mesaja cavab (əməkdaş ↔ tələbə). readAt yalnız qarşı tərəf açanda təyin olunur. */
export interface StaffReply {
  id: string;
  messageId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  readAt?: string;
}

/** Admin tərəfindən yaradılan əlavə səhifə (/p/<slug>); məzmun təhlükəsiz Markdown-dır. */
export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}
