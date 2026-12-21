import type { Tri } from '@/config/uiStrings';

/** Fayl yükləmə, forma sahələri və dialoqlar: [az, kk, en]. */
export const UI_FORMS = {
  'dlg.sendMessage': ['Mesaj göndər', 'Хабарлама жіберу', 'Send a message'],

  // Fayl yükləmə yoxlamaları
  'upl.unsupported': ['Bu fayl tipi dəstəklənmir. İcazə verilənlər: {f}.', 'Бұл файл түріне қолдау көрсетілмейді. Рұқсат етілгендер: {f}.', 'This file type is not supported. Allowed types: {f}.'],
  'upl.empty': ['Fayl boşdur.', 'Файл бос.', 'The file is empty.'],
  'upl.nameTooLong': ['Fayl adı çox uzundur (ən çox 180 simvol).', 'Файл атауы тым ұзын (ең көбі 180 таңба).', 'The file name is too long (180 characters at most).'],
  'upl.contentMismatch': ['Faylın məzmunu uzantısına uyğun gəlmir.', 'Файл мазмұны оның кеңейтімімен сәйкес келмейді.', 'The file content does not match its extension.'],
  'upl.photoFormat': ['Şəkil JPG, PNG və ya WEBP formatında olmalıdır.', 'Сурет JPG, PNG немесе WEBP форматында болуы керек.', 'The image must be in JPG, PNG or WEBP format.'],
  'upl.photoEmpty': ['Şəkil faylı boşdur.', 'Сурет файлы бос.', 'The image file is empty.'],
  'upl.photoTooLarge': ['Şəkil 2 MB-dan böyük ola bilməz.', 'Сурет 2 МБ-тан үлкен болмауы керек.', 'The image cannot be larger than 2 MB.'],
  'upl.photoMime': ['Şəklin tipi uzantısına uyğun gəlmir.', 'Сурет түрі оның кеңейтімімен сәйкес келмейді.', 'The image type does not match its extension.'],
  'upl.photoContent': ['Şəklin məzmunu uzantısına uyğun gəlmir.', 'Сурет мазмұны оның кеңейтімімен сәйкес келмейді.', 'The image content does not match its extension.'],
  'upl.srvMime': ['Server bu fayl tipini qəbul etmədi.', 'Сервер бұл файл түрін қабылдамады.', 'The server did not accept this file type.'],
  'upl.srvSize': ['Fayl serverin icazə verdiyi ölçüdən böyükdür.', 'Файл сервер рұқсат ететін өлшемден үлкен.', 'The file is larger than the server allows.'],
  'upl.srvForbidden': ['Fayl yükləmək üçün icazəniz yoxdur.', 'Файл жүктеуге рұқсатыңыз жоқ.', 'You do not have permission to upload files.'],
  'upl.srvNetwork': ['Şəbəkə xətası. Fayl yüklənmədi, yenidən cəhd edin.', 'Желі қатесі. Файл жүктелмеді, қайта көріңіз.', 'Network error. The file was not uploaded, try again.'],
  'upl.srvBucket': ['Fayl anbarı hələ qurulmayıb. Supabase miqrasiyalarını işə salın.', 'Файл қоймасы әлі құрылмаған. Supabase миграцияларын іске қосыңыз.', 'The file storage has not been set up yet. Run the Supabase migrations.'],
  'upl.srvUnknown': ['Fayl yüklənə bilmədi. Bir az sonra yenidən cəhd edin.', 'Файл жүктелмеді. Біраздан кейін қайта көріңіз.', 'The file could not be uploaded. Try again in a moment.'],

  // Forma sahələri
  'form.required': ['Bu sual məcburidir.', 'Бұл сұрақ міндетті.', 'This question is required.'],
  'form.enterText': ['Mətn daxil edin.', 'Мәтін енгізіңіз.', 'Enter some text.'],
  'form.maxChars': ['Ən çox {n} simvol ola bilər.', 'Ең көбі {n} таңба болуы мүмкін.', 'At most {n} characters are allowed.'],
  'form.badEmail': ['E-poçt ünvanı düzgün deyil.', 'Электрондық пошта мекенжайы дұрыс емес.', 'The email address is not valid.'],
  'form.enterNumber': ['Ədəd daxil edin.', 'Сан енгізіңіз.', 'Enter a number.'],
  'form.scaleRange': ['1 ilə {n} arasında qiymət seçin.', '1 мен {n} аралығындағы бағаны таңдаңыз.', 'Select a rating between 1 and {n}.'],
  'form.badDate': ['Tarix düzgün deyil.', 'Күні дұрыс емес.', 'The date is not valid.'],
  'form.pickOne': ['Variantlardan birini seçin.', 'Нұсқалардың бірін таңдаңыз.', 'Select one of the options.'],
  'form.pickFrom': ['Variantlardan seçin.', 'Нұсқалардан таңдаңыз.', 'Select from the options.'],
  'form.fixFields': ['Qırmızı ilə işarələnmiş sahələri düzəldin.', 'Қызылмен белгіленген өрістерді түзетіңіз.', 'Fix the fields marked in red.'],
  'form.choose': ['Seçin…', 'Таңдаңыз…', 'Select…'],
  'form.scaleHint': ['1 — ən aşağı, {n} — ən yüksək', '1 — ең төмен, {n} — ең жоғары', '1 — lowest, {n} — highest'],
  'form.previewNote': ['Önizləmə rejimi: cavab göndərilmir.', 'Алдын ала қарау режимі: жауап жіберілмейді.', 'Preview mode: no response is sent.'],
} as const satisfies Record<string, Tri>;
