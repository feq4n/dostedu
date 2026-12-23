import { tl } from '@/lib/adminLabels';
import { CheckField, SelectField } from '@/components/ui';
import { L, useLang } from '@/lib/lang';
import { DEFAULT_CONTAINER, FONTS, MODE_OPTIONS, RADIUS_OPTIONS, SHADOW_OPTIONS, type ModeKey, type RadiusKey, type ShadowKey, type ThemeConfig } from '@/lib/siteConfig';
import { Panel, type TabProps } from './shared';

const fontOptions = () => Object.entries(FONTS).map(([k, f]) => <option key={k} value={k}>{tl(f.label)}</option>);

export function LookTab({ draft, update }: TabProps) {
  useLang();
  useLang();
  const t = draft.theme;
  const set = (patch: Partial<ThemeConfig>) => update((d) => ({ ...d, theme: { ...d.theme, ...patch } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L("Şriftlər", "Қаріптер", "Typography")} text={L('Şriftlər Google Fonts-dan yüklənir (Azərbaycan hərfləri dəstəklənir). Sistem şrifti ən sürətlidir.', 'Қаріптер Google Fonts-тан жүктеледі (әзербайжан әріптері қолдау табады). Жүйелік қаріп ең жылдам.', 'Fonts load from Google Fonts (Azerbaijani letters are supported). The system font is the fastest.')}>
        <SelectField label={L("Əsas mətn şrifti", "Негізгі мәтін қарпі", "Body font")} value={t.fontSans} onChange={(e) => set({ fontSans: e.target.value })}>
          <option value="">{L("Standart (Manrope)", "Әдепкі (Manrope)", "Default (Manrope)")}</option>{fontOptions()}
        </SelectField>
        <SelectField label={L("Başlıq şrifti", "Тақырып қарпі", "Heading font")} value={t.fontDisplay} onChange={(e) => set({ fontDisplay: e.target.value })}>
          <option value="">{L("Standart (Bricolage Grotesque)", "Әдепкі (Bricolage Grotesque)", "Default (Bricolage Grotesque)")}</option>{fontOptions()}
        </SelectField>
        <div className="grid gap-1.5">
          <label htmlFor="font-scale" className="text-sm font-semibold">{L("Şrift ölçüsü", "Қаріп өлшемі", "Font size")}: {t.fontScale}%</label>
          <input id="font-scale" type="range" min={85} max={130} step={5} value={t.fontScale} onChange={(e) => set({ fontScale: Number(e.target.value) })} className="accent-[var(--brand)]" />
          <p className="text-xs text-muted">{L("Bütün mətn, düymə və boşluqlar mütənasib dəyişir. Standart 100%.", "Барлық мәтін, батырма және аралықтар пропорционалды өзгереді. Әдепкісі — 100%.", "All text, buttons and spacing scale proportionally. Default is 100%.")}</p>
        </div>
      </Panel>

      <Panel title={L("Forma və düzülüş", "Пішін және орналасу", "Shape and layout")}>
        <SelectField label={L("Künclərin yumrulaşması", "Бұрыштардың дөңгелектенуі", "Corner rounding")} value={t.radius} onChange={(e) => set({ radius: e.target.value as RadiusKey })}>
          {RADIUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{tl(o.label)}</option>)}
        </SelectField>
        <SelectField label={L("Kölgələr", "Көлеңкелер", "Shadows")} value={t.shadow} onChange={(e) => set({ shadow: e.target.value as ShadowKey })}>
          {SHADOW_OPTIONS.map((o) => <option key={o.value} value={o.value}>{tl(o.label)}</option>)}
        </SelectField>
        <div className="grid gap-1.5">
          <label htmlFor="container-w" className="text-sm font-semibold">{L(`Geniş səhifələrin eni: ${t.containerWidth}px`, `Кең беттердің ені: ${t.containerWidth}px`, `Wide page width: ${t.containerWidth}px`)}</label>
          <input id="container-w" type="range" min={960} max={1920} step={40} value={t.containerWidth} onChange={(e) => set({ containerWidth: Number(e.target.value) })} className="accent-[var(--brand)]" />
          <p className="text-xs text-muted">{L("Standart", "Әдепкі", "Default")} {DEFAULT_CONTAINER}px. {L("Ana səhifə, footer və yuxarı panelin maksimal eni.", "Басты бет, төменгі колонтитул және жоғарғы панельдің ең үлкен ені.", "Maximum width of the home page, footer and top panel.")}</p>
        </div>
        <CheckField label={L("Hərəkət effektləri (animasiyalar) aktiv olsun", "Қозғалыс әсерлері (анимациялар) қосылсын", "Enable motion effects (animations)")} checked={t.animations} onChange={(e) => set({ animations: e.target.checked })} />
        <CheckField label={L("Ana səhifənin girişində nöqtəli naxış göstərilsin", "Басты беттің жоғарғы бөлігінде нүктелі өрнек көрсетілсін", "Show dotted pattern in the home page hero")} checked={t.heroPattern} onChange={(e) => set({ heroPattern: e.target.checked })} />
      </Panel>

      <Panel title={L("Tema rejimi", "Тақырып режимі", "Theme mode")}>
        <SelectField label={L("İlk ziyarətdə tema", "Алғашқы кіргендегі тақырып", "Theme on first visit")} value={t.defaultMode} onChange={(e) => set({ defaultMode: e.target.value as ModeKey })} hint={L("İstifadəçi özü açıq/tünd seçibsə onun seçimi qalır.", "Пайдаланушы ашық немесе күңгірт тақырыпты өзі таңдаса, сол таңдау сақталады.", "If the user has chosen light or dark mode, their choice is kept.")}>
          {MODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{tl(o.label)}</option>)}
        </SelectField>
      </Panel>
    </div>
  );
}
