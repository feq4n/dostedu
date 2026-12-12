import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSeo } from '@/hooks/useSeo';
import { PageHeader } from '@/components/ui';

/** Yekun mətn hər iki kollecin hüquqşünası tərəfindən təsdiq edilməlidir; təsdiqdən sonra false edin. */
const NEEDS_LEGAL_REVIEW = true;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mb-6"><h2 className="mb-2 text-lg font-bold">{title}</h2>{children}</section>;
}
const Ul = ({ items }: { items: string[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

function Shell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title={title} text={text} />
      {NEEDS_LEGAL_REVIEW && <p role="note" className="mb-6 rounded-lg border border-current/20 p-3 text-sm">Bu mətn ilkin variantdır və hər iki kollecin təsdiqindən sonra yekunlaşacaq.</p>}
      {children}
    </div>
  );
}

export function Privacy() {
  useSeo('Məxfilik siyasəti', 'DostEdu platformasında şəxsi məlumatların necə toplanması, istifadəsi və qorunması.');
  return (
    <Shell title="Məxfilik siyasəti" text="Məlumatlarınızın necə toplandığı, istifadə olunduğu və hüquqlarınız.">
      <Section title="Hansı məlumatlar toplanır">
        <Ul items={['Qeydiyyat məlumatları: ad, soyad, e-poçt, kollec, rol (tələbə, müəllim, əməkdaş) və maraq dairəsi.', 'Platformadakı fəaliyyət: tədbir və müsabiqə qeydiyyatları, layihə təqdimləri və komanda üzvlükləri, aldığınız sertifikatlar, saxladığınız materiallar.', 'Göndərdiyiniz mesajlar və formalara verdiyiniz cavablar.']} />
      </Section>
      <Section title="Məlumatlardan nə üçün istifadə olunur">
        <p>Yalnız platformanın işləməsi üçün: hesabınızı idarə etmək, tədbir və layihələri təşkil etmək, sertifikat vermək, sizə uyğun tədbir və layihələri göstərmək və iştirak statistikasını (ümumi say şəklində) hazırlamaq.</p>
      </Section>
      <Section title="Kim nəyi görür">
        <Ul items={['İştirakçılar siyahısında adınız, kolleciniz, rolunuz və maraqlarınız yalnız siz razılıq verdikdə və yalnız daxil olmuş istifadəçilərə görünür. E-poçtunuz göstərilmir.', 'Nailiyyətlər səhifəsində adınız yalnız siz razılıq verdikdə göstərilir.', 'Layihə komandalarında adınız, kolleciniz və rolunuz daxil olmuş istifadəçilərə görünür.', 'Tədbir qeydiyyatı siyahısını (e-poçt daxil) yalnız kollec koordinatorları və administratorlar görür.', 'Dostluq istəyi göndərdiyiniz və ya qəbul etdiyiniz şəxs adınızı, kolleciniz və rolunuzu görür.', 'Dostlarınızla yazışmalar yalnız sizə və dostunuza görünür. Mesajı şikayət etsəniz, həmin mesajın mətni moderatorlara (koordinatorlara və administratorlara) göstərilir. Mesajlar platformanın bazasında şifrələnməmiş saxlanır.', 'Razılığınızı istənilən vaxt kabinetdəki İştirakçılar səhifəsindən geri götürə bilərsiniz.']} />
      </Section>
      <Section title="Məlumatların saxlanması">
        <p>Məlumatlar Supabase xidmətində saxlanır. Məlumatların saxlandığı ölkə və saxlama müddəti kolleclərin razılaşdırdığı qaydaya uyğun burada dəqiqləşdiriləcək.</p>
      </Section>
      <Section title="Hüquqlarınız">
        <Ul items={['Məlumatlarınıza baxmaq və düzəliş etmək (profil səhifəsində özünüz də edə bilərsiniz).', 'Hesabınızın və məlumatlarınızın silinməsini tələb etmək.', 'Verdiyiniz razılığı geri götürmək.', 'Məlumatlarınızın istifadəsi ilə bağlı etiraz etmək və ya şikayət vermək.']} />
        <p className="mt-2">Silmə və digər müraciətlər üçün <Link to="/contact" className="underline">Əlaqə</Link> səhifəsindən yazın.</p>
      </Section>
      <Section title="İdarəetmə">
        <p>DostEdu-nun müəllifi və idarəedicisi hər iki kollecdir: Azərbaycan Dövlət Pedaqoji Kolleci və J.K. Bukenov adına Qaraqanda kolleci.</p>
      </Section>
    </Shell>
  );
}

export function Rules() {
  useSeo('Kontent qaydaları', 'DostEdu platformasında davranış və kontent qaydaları.');
  return (
    <Shell title="Kontent qaydaları" text="Platforma hər kəs üçün hörmətli və təhlükəsiz məkan olmalıdır.">
      <Section title="Gözlənilən davranış">
        <Ul items={['Digər iştirakçılara, iki ölkənin mədəniyyətinə və dəyərlərinə hörmət edin.', 'Yalnız özünüzə aid və ya paylaşmağa icazəniz olan məzmun yerləşdirin.', 'Başqasının şəxsi məlumatını onun razılığı olmadan paylaşmayın.']} />
      </Section>
      <Section title="Qadağan olunanlar">
        <Ul items={['Təhqir, hədə, təzyiq, ayrı-seçkilik və nifrət çağırışı.', 'Yalan məlumat, saxta sertifikat və başqasının adından çıxış.', 'Müəllif hüquqlarını pozan materiallar.', 'Spam, reklam və platformanın işinə zərər verən hərəkətlər.']} />
      </Section>
      <Section title="Nəzarət">
        <p>Kontentə nəzarəti kollec koordinatorları və administratorlar həyata keçirir. Qaydaları pozan məzmun silinə, hesab isə məhdudlaşdırıla bilər.</p>
      </Section>
      <Section title="Şikayət">
        <p>Qayda pozuntusu görsəniz, <Link to="/contact" className="underline">Əlaqə</Link> səhifəsi vasitəsilə bildirin.</p>
      </Section>
    </Shell>
  );
}
