import type { SupabaseClient } from '@supabase/supabase-js';

export type Role = 'owner' | 'editor';

/** Where a person stands on the way in. */
export type Step =
  | { name: 'password' }
  | { name: 'enroll'; factorId: string; qr: string; secret: string }
  | { name: 'code'; factorId: string }
  | { name: 'not-admin' }
  | { name: 'in'; role: Role };

/** The QR code arrives as raw SVG, which an image address can only hold when encoded. */
function asImage(qr: string): string {
  const start = qr.indexOf('<svg');
  return start < 0 ? qr : `data:image/svg+xml,${encodeURIComponent(qr.slice(start))}`;
}

/** Works out the next step from the saved session. Throws on network or server errors. */
export async function currentStep(db: SupabaseClient): Promise<Step> {
  const { data: session, error: sessionError } = await db.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session.session) return { name: 'password' };

  const { data: level, error: levelError } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (levelError) throw levelError;

  if (level.currentLevel !== 'aal2') {
    const { data: factors, error } = await db.auth.mfa.listFactors();
    if (error) throw error;
    const ready = factors.totp[0];
    if (ready) return { name: 'code', factorId: ready.id };

    // A half-finished setup cannot be resumed, because its QR code is shown only once.
    for (const factor of factors.all.filter((f) => f.status === 'unverified')) {
      const { error: removeError } = await db.auth.mfa.unenroll({ factorId: factor.id });
      if (removeError) throw removeError;
    }
    const { data: added, error: enrollError } = await db.auth.mfa.enroll({
      factorType: 'totp',
      issuer: 'Asafar Fein',
      friendlyName: 'Authenticator',
    });
    if (enrollError) throw enrollError;
    return { name: 'enroll', factorId: added.id, qr: asImage(added.totp.qr_code), secret: added.totp.secret };
  }

  const { data: admin, error } = await db
    .from('admins')
    .select('role')
    .eq('user_id', session.session.user.id)
    .maybeSingle<{ role: Role }>();
  if (error) throw error;
  return admin ? { name: 'in', role: admin.role } : { name: 'not-admin' };
}

/** Hotel rules refused a change; the database lists what is missing. */
export const notReady = (error: unknown) => (error as { message?: string } | null)?.message === 'not ready';

/** The site is newer than the database: a table or function is not there yet. */
export const notInstalled = (error: unknown) => ['PGRST202', 'PGRST205', '42P01'].includes((error as { code?: string } | null)?.code ?? '');

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'الإيميل أو كلمة السر غلط.',
  email_not_confirmed: 'الإيميل ده لسه ما اتأكدش.',
  mfa_verification_failed: 'الكود غلط أو وقته خلص. اكتب الكود اللي ظاهر دلوقتي.',
  mfa_challenge_expired: 'الكود وقته خلص. اكتب الكود اللي ظاهر دلوقتي.',
  over_request_rate_limit: 'جربت كتير ورا بعض. استنى دقيقة وجرّب تاني.',
};

export function explain(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (MESSAGES[code]) return MESSAGES[code];
  // The system answered, so blaming the connection would send the person the wrong way.
  if (code) return `حصلت مشكلة في النظام نفسه، مش من النت. رقمها: ${code}`;
  return 'مقدرناش نوصل للنظام. اتأكد من النت وجرّب تاني.';
}
