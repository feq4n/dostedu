import { SelectField, TextField } from '@/components/ui';
import { colleges, roleLabels, selfRoles } from '@/utils/labels';

export interface CollegeValue { college: string; role: string; interests: string }
export interface CollegeErrors { college?: string; role?: string }

export const emptyCollege: CollegeValue = { college: '', role: 'student', interests: '' };

export function validateCollege(v: CollegeValue): CollegeErrors {
  const e: CollegeErrors = {};
  if (!(v.college in colleges)) e.college = 'Kolleci seçin';
  if (!(selfRoles as readonly string[]).includes(v.role)) e.role = 'Rolu seçin';
  return e;
}
export const hasCollegeErrors = (e: CollegeErrors) => Object.keys(e).length > 0;

/** Qeydiyyat və profil üçün ortaq sahələr: kollec, rol, maraqlar (sosial-is-dəki ixtisas/qrup seçiminin yerini tutur). */
export function CollegeFields({ value, errors, disabled, hideRole, onChange }: {
  value: CollegeValue; errors?: CollegeErrors; disabled?: boolean; hideRole?: boolean; onChange: (v: CollegeValue) => void;
}) {
  return (
    <>
      <SelectField label="Kollec" value={value.college} disabled={disabled} error={errors?.college} onChange={(e) => onChange({ ...value, college: e.target.value })}>
        <option value="">Kolleci seçin</option>
        {Object.entries(colleges).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </SelectField>
      {!hideRole && (
        <SelectField label="Rol" value={value.role} disabled={disabled} error={errors?.role} onChange={(e) => onChange({ ...value, role: e.target.value })}>
          {selfRoles.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}
        </SelectField>
      )}
      <TextField label="Maraqlar" hint="Vergüllə ayırın: musiqi, idman, proqramlaşdırma" maxLength={200} value={value.interests} disabled={disabled} onChange={(e) => onChange({ ...value, interests: e.target.value })} />
    </>
  );
}
