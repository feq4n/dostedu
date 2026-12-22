import { useRef, useState } from 'react';
import { L, useLang } from '@/lib/lang';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { Button, ConfirmDialog, ErrorBanner } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { DEFAULT_CONFIG, exportConfig, importConfig, type SiteConfig } from '@/lib/siteConfig';
import { saveBlob } from '@/utils/download';
import { Panel, selectCls, type TabProps } from './shared';

export function AdvancedTab({ draft, update, setDraftAll }: TabProps & { setDraftAll: (c: SiteConfig) => void }) {
  useLang();
  const ref = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [err, setErr] = useState('');
  const [confirm, setConfirm] = useState(false);
  const doImport = async (f: File | undefined) => {
    if (!f) return;
    setErr('');
    try { setDraftAll(importConfig(await f.text())); toast.success(L('Fayl yükləndi. Yoxlayın və “Yadda saxla” düyməsinə basın.', 'Файл жүктелді. Тексеріп, “Сақтау” түймесін басыңыз.', 'File imported. Review it and click “Save”.')); }
    catch { setErr(L('Fayl düzgün tənzimləmə faylı deyil.', 'Бұл дұрыс баптау файлы емес.', 'This is not a valid settings file.')); }
    if (ref.current) ref.current.value = '';
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <Panel title={L("Xüsusi CSS", "Арнайы CSS", "Custom CSS")} text={L("Bütün saytın görünüşünü CSS ilə dəyişin. Səhv qaydalar tətbiq olunmur. @import qadağandır.", "CSS арқылы бүкіл сайттың көрінісін өзгертіңіз. Қате ережелер қолданылмайды. @import қолдануға тыйым салынған.", "Customize the entire site with CSS. Invalid rules are ignored. @import is not allowed.")}>
          <textarea aria-label={L("Xüsusi CSS", "Арнайы CSS", "Custom CSS")} rows={12} spellCheck={false} maxLength={20000} value={draft.css} onChange={(e) => update((d) => ({ ...d, css: e.target.value }))}
            placeholder={'.eyebrow { letter-spacing: 0.2em; }\nh1 { text-transform: uppercase; }'} className={`${selectCls} resize-y font-mono text-sm`} />
          <p className="text-xs text-muted">{draft.css.length} / 20000 {L("simvol", "таңба", "characters")}</p>
        </Panel>
      </div>
      <Panel title={L("Ehtiyat nüsxə", "Сақтық көшірме", "Backup")} text={L("Bütün tənzimləmələri fayl kimi ixrac edin və sonra geri idxal edin.", "Барлық баптауларды файлға экспорттап, кейін қайта импорттаңыз.", "Export all settings to a file and import them later.")}>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => void saveBlob('sayt-tenzimlemeleri.json', new Blob([exportConfig(draft)], { type: 'application/json' }))}><Download className="size-4" aria-hidden />{L("Yüklə (JSON)", "Жүктеу (JSON)", "Download (JSON)")}</Button>
          <input ref={ref} type="file" accept="application/json,.json" className="sr-only" aria-label={L("Tənzimləmə faylı seç", "Баптау файлын таңдаңыз", "Choose a settings file")} onChange={(e) => void doImport(e.target.files?.[0])} />
          <Button variant="secondary" onClick={() => ref.current?.click()}><Upload className="size-4" aria-hidden />{L("Fayldan yüklə", "Файлдан импорттау", "Import from file")}</Button>
        </div>
        {err && <ErrorBanner>{err}</ErrorBanner>}
      </Panel>
      <Panel title={L("Hər şeyi sıfırla", "Барлығын қалпына келтіру", "Reset everything")} text={L("Rəng, şrift, mətn, menyu, ana səhifə, funksiya və brend tənzimləmələri standart vəziyyətə qayıdır. Dəyişiklikləri tətbiq etmək üçün yadda saxlayın. Sonra Tarixçə bölməsindən əvvəlki versiyanı bərpa edə bilərsiniz.", "Түстер, қаріптер, мәтіндер, мәзір, басты бет, функциялар және бренд баптаулары әдепкі күйге қайтады. Өзгерістерді қолдану үшін сақтаңыз. Кейін Тарих бөлімінен алдыңғы нұсқаны қалпына келтіруге болады.", "Colors, fonts, text, navigation, home page, feature and brand settings return to defaults. Save to apply the changes. You can restore an earlier version from History afterward.")}>
        <div><Button variant="danger" onClick={() => setConfirm(true)}><RotateCcw className="size-4" aria-hidden />{L("Standarta qaytar", "Әдепкіге қайтару", "Reset to defaults")}</Button></div>
      </Panel>
      <ConfirmDialog open={confirm} title={L("Hər şey standarta qayıtsın?", "Барлығы әдепкі күйге қайтарылсын ба?", "Reset everything to defaults?")} text={L("Qaralamadakı bütün tənzimləmələr silinəcək. Yadda saxlamasanız, saytda heç nə dəyişməyəcək.", "Нобайдағы барлық баптау жойылады. Сақтамасаңыз, сайтта ештеңе өзгермейді.", "All settings in the draft will be cleared. Nothing changes on the site unless you save.")} confirmLabel={L("Standarta qaytar", "Әдепкіге қайтару", "Reset to defaults")}
        onClose={() => setConfirm(false)} onConfirm={() => { setDraftAll(DEFAULT_CONFIG); setConfirm(false); }} />
    </div>
  );
}
