export type ReportKind = 'wrong_info' | 'broken_link' | 'photo' | 'other';

export const REPORT_KINDS: Record<ReportKind, string> = {
  wrong_info: 'معلومة غلط',
  broken_link: 'لينك مش شغال',
  photo: 'صورة غلط أو من غير إذن',
  other: 'حاجة تانية',
};

export const NOTE_LIMIT = 600;

export interface ReportErrors {
  kind?: string;
  note?: string;
  email?: string;
}

/** The database checks the same rules again. */
export function checkReport({ kind, note, email }: { kind: string; note: string; email: string }): ReportErrors {
  const errors: ReportErrors = {};
  if (!(kind in REPORT_KINDS)) errors.kind = 'اختاروا نوع المشكلة.';
  if (note.trim().length < 5) errors.note = 'اكتبوا إيه الغلط، ولو في كام كلمة.';
  if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) errors.email = 'الإيميل مش مكتوب صح. ممكن تسيبوه فاضي.';
  return errors;
}
