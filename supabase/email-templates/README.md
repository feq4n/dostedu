# Supabase məktub şablonları

Hər faylı Supabase Dashboard → Authentication → Email Templates bölməsində uyğun şablona yapışdırın və mövzunu yazın:

- confirm-signup.html → mövzu: DostEdu: qeydiyyat təsdiq kodu
- recovery.html → mövzu: DostEdu: şifrənin bərpası
- magic-link.html → mövzu: DostEdu: giriş keçidi
- invite.html → mövzu: DostEdu: dəvət
- email-change.html → mövzu: DostEdu: e-poçt dəyişikliyinin təsdiqi
- reauthentication.html → mövzu: DostEdu: təsdiq kodu

Bu şablonlar yalnız `api/auth-email.ts` (Send Email Hook) istifadə edilmədikdə lazımdır. Yenidən yaratmaq: `node scripts/build-email-templates.mjs`.
