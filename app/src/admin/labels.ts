import type { Hotel } from '@/domain/hotel';

export const PUBLICATION: Record<Hotel['publication'], string> = {
  draft: 'مسودة',
  in_review: 'مستني مراجعة',
  published: 'منشور',
  needs_update: 'محتاج تحديث',
  suspended: 'موقوف',
  archived: 'في الأرشيف',
};
export const VERIFICATION: Record<Hotel['verification'], string> = {
  pending: 'لسه ما اتأكدناش منه',
  verified: 'اتأكدنا منه',
  rejected: 'مرفوض',
};

/** What can stop a hotel from being published, in the order the page lists it. Codes come from the database. */
export const REQUIREMENTS: { codes: string[]; label: string; missing: string }[] = [
  { codes: ['official_record', 'future_date'], label: 'إثبات رسمي بتاريخه', missing: 'املا جزء "الإثبات الرسمي" كله.' },
  { codes: ['confirmation', 'confirmation_old'], label: 'تأكيد من آخر 12 شهر', missing: 'محتاج تأكيد إن الفندق شغال، عمره أقل من 12 شهر.' },
  { codes: ['address', 'coordinates'], label: 'العنوان والمكان على الخريطة', missing: 'اكتب المنطقة والعنوان ومكانه على الخريطة.' },
  { codes: ['summary'], label: 'وصف الفندق', missing: 'اكتب وصف من 40 حرف على الأقل.' },
  { codes: ['beach_and_meals'], label: 'الشط والأكل', missing: 'جاوب على الشط والأكل، حتى لو الإجابة "لسه مش عارفين".' },
  { codes: ['eight_facts'], label: '8 معلومات بمصادرها', missing: 'محتاج 8 معلومات على الأقل ليها مصدر وتاريخ.' },
  { codes: ['not_verified'], label: 'تأكيد إنه نفس الفندق', missing: 'بعد ما الإثبات يكمل، دوس على زرار التأكيد تحت.' },
];
