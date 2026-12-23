import { L } from '@/lib/lang';

// Hazır maraqlar bazada "#kod" kimi saxlanılır, hər istifadəçi öz dilində görür.
// Sıra: [az, kk, en, tövsiyə üçün əlavə açar sözlər]
export const INTERESTS: Record<string, [string, string, string, string]> = {
  sport: ['İdman', 'Спорт', 'Sports', 'futbol voleybol футбол волейбол football'],
  music: ['Musiqi', 'Музыка', 'Music', 'konsert концерт concert'],
  art: ['Rəsm və sənət', 'Сурет және өнер', 'Art', 'sərgi көрме exhibition'],
  dance: ['Rəqs', 'Би', 'Dance', ''],
  reading: ['Kitab və ədəbiyyat', 'Кітап және әдебиет', 'Books', 'şeir поэзия literature'],
  coding: ['Proqramlaşdırma', 'Бағдарламалау', 'Programming', 'hakaton хакатон hackathon'],
  robotics: ['Robototexnika', 'Робототехника', 'Robotics', 'robot робот'],
  languages: ['Dillər', 'Тілдер', 'Languages', 'ingilis ағылшын english'],
  science: ['Elm', 'Ғылым', 'Science', 'olimpiada олимпиада olympiad'],
  volunteering: ['Könüllülük', 'Еріктілік', 'Volunteering', 'könüllü волонтер volunteer'],
};

const MARK = /^#([a-z]+)$/;

/** "#sport,#music,sərbəst mətn" → hazır kodlar + "Digər" mətni. */
export function parseInterests(value: string | undefined): { codes: string[]; other: string } {
  const parts = (value ?? '').split(',');
  const codes: string[] = [];
  while (parts.length) {
    const code = MARK.exec(parts[0].trim())?.[1];
    if (!code || !(code in INTERESTS)) break;
    codes.push(code);
    parts.shift();
  }
  return { codes, other: parts.join(',') };
}

export function joinInterests(codes: string[], other: string): string {
  return [...codes.map((c) => `#${c}`), ...(other ? [other] : [])].join(',');
}

export const interestLabel = (code: string): string => L(INTERESTS[code][0], INTERESTS[code][1], INTERESTS[code][2]);

export function formatInterests(value: string | undefined): string {
  const { codes, other } = parseInterests(value);
  return [...codes.map(interestLabel), other.trim()].filter(Boolean).join(', ');
}
