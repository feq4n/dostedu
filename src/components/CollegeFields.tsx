import { SelectField, TextField } from '@/components/ui';
import { colleges, roleLabels, selfRoles } from '@/utils/labels';
import { tr, useT } from '@/lib/ui18n';
import { L } from '@/lib/lang';
import { INTERESTS, interestLabel, joinInterests, parseInterests } from '@/lib/interests';

export interface CollegeValue { college: string; role: string; interests: string }
export interface CollegeErrors { college?: string; role?: string }

export const emptyCollege: CollegeValue = { college: '', role: 'student', interests: '' };

export function validateCollege(v: CollegeValue): CollegeErrors {
  const e: CollegeErrors = {};
  if (!(v.college in colleges)) e.college = tr('college.choose');
  if (!(selfRoles as readonly string[]).includes(v.role)) e.role = tr('college.role');
  return e;
}
export const hasCollegeErrors = (e: CollegeErrors) => Object.keys(e).length > 0;

/** Qeydiyyat və profil üçün ortaq sahələr: kollec, rol, maraqlar. */
export function CollegeFields({ value, errors, disabled, hideRole, onChange }: {
  value: CollegeValue; errors?: CollegeErrors; disabled?: boolean; hideRole?: boolean; onChange: (v: CollegeValue) => void;
}) {
  const t = useT();
  const { codes, other } = parseInterests(value.interests);
  const toggle = (code: string) => onChange({ ...value, interests: joinInterests(codes.includes(code) ? codes.filter((c) => c !== code) : [...codes, code], other) });
  return (
    <>
      <p className="text-sm text-muted">{L('Ad və soyadınızı latın hərfləri ilə yazın.', 'Аты-жөніңізді латын әріптерімен жазыңыз.', 'Write your first and last name in Latin letters.')}</p>
      <SelectField label={t('college.label')} value={value.college} disabled={disabled} error={errors?.college} onChange={(e) => onChange({ ...value, college: e.target.value })}>
        <option value="">{t('college.choose')}</option>
        {Object.entries(colleges).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </SelectField>
      {!hideRole && (
        <SelectField label={t('profile.role')} value={value.role} disabled={disabled} error={errors?.role} onChange={(e) => onChange({ ...value, role: e.target.value })}>
          {selfRoles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
        </SelectField>
      )}
      <fieldset disabled={disabled}>
        <legend className="mb-2 text-sm font-semibold">{t('college.interests')}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.keys(INTERESTS).map((code) => (
            <button key={code} type="button" aria-pressed={codes.includes(code)} onClick={() => toggle(code)} className={`min-h-11 rounded-full border px-3 text-sm ${codes.includes(code) ? 'border-brand bg-surface-2 font-semibold' : 'border-line'}`}>
              {codes.includes(code) ? '✓ ' : ''}{interestLabel(code)}
            </button>
          ))}
        </div>
      </fieldset>
      <TextField label={L('Digər (istəyə görə)', 'Басқа (қалауыңызша)', 'Other (optional)')} maxLength={150} value={other} disabled={disabled} onChange={(e) => onChange({ ...value, interests: joinInterests(codes, e.target.value) })} />
    </>
  );
}
