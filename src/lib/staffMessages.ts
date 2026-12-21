import { tr } from '@/lib/ui18n';

/** Əməkdaşlara mesaj: uzunluq limitləri və yoxlama. Eyni limitlər verilənlər bazasında CHECK ilə də tətbiq olunur. */
export const SUBJECT_MIN = 3;
export const SUBJECT_MAX = 150;
export const MESSAGE_MIN = 5;
export const MESSAGE_MAX = 3000;
export const SENDER_NAME_MAX = 100;
export const SENDER_GROUP_MAX = 50;

export interface StaffMessageErrors { subject?: string; message?: string }
export interface StaffSenderErrors { senderName?: string; senderGroup?: string }
export interface StaffMessageDraftErrors extends StaffSenderErrors, StaffMessageErrors { recipient?: string }

export const normalizeSpaces = (v: string) => v.replace(/\s+/g, ' ').trim();

/** Mesajlar cari dildə qaytarılır (render zamanı çağırılır). */
export function validateStaffSender(name: string, group: string): StaffSenderErrors {
  const n = normalizeSpaces(name);
  const g = normalizeSpaces(group);
  const errors: StaffSenderErrors = {};
  if (!n) errors.senderName = tr('msg.v.nameEmpty');
  else if (n.length > SENDER_NAME_MAX) errors.senderName = tr('msg.v.nameMax', { n: SENDER_NAME_MAX });
  if (!g) errors.senderGroup = tr('msg.v.groupEmpty');
  else if (g.length > SENDER_GROUP_MAX) errors.senderGroup = tr('msg.v.groupMax', { n: SENDER_GROUP_MAX });
  return errors;
}

export function validateStaffMessage(subject: string, message: string): StaffMessageErrors {
  const s = subject.trim();
  const m = message.trim();
  const errors: StaffMessageErrors = {};
  if (!s) errors.subject = tr('msg.v.subjectEmpty');
  else if (s.length < SUBJECT_MIN) errors.subject = tr('msg.v.subjectMin', { n: SUBJECT_MIN });
  else if (s.length > SUBJECT_MAX) errors.subject = tr('msg.v.subjectMax', { n: SUBJECT_MAX });
  if (!m) errors.message = tr('msg.v.messageEmpty');
  else if (m.length < MESSAGE_MIN) errors.message = tr('msg.v.messageMin', { n: MESSAGE_MIN });
  else if (m.length > MESSAGE_MAX) errors.message = tr('msg.v.messageMax', { n: MESSAGE_MAX });
  return errors;
}

export interface StaffMessageFields { recipientId: string; senderName: string; senderGroup: string; subject: string; message: string }

export function validateStaffMessageFields(f: StaffMessageFields): StaffMessageDraftErrors {
  const errors: StaffMessageDraftErrors = { ...validateStaffSender(f.senderName, f.senderGroup), ...validateStaffMessage(f.subject, f.message) };
  if (!f.recipientId) errors.recipient = tr('msg.v.recipient');
  return errors;
}

export const STAFF_MESSAGES_CHANGED = 'staff-messages-changed';
