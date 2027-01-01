# Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi (v2.1)

GitHub Pages üzerinde tamamen ücretsiz barındırılabilen, arka uç olarak **Supabase (PostgreSQL + Auth + RLS)** kullanan, mobil öncelikli (**PWA destekli**) ve **Türkçe / İngilizce / Arapça (tam RTL)** çok dilli yoklama takip sistemi.

---

## Özellikler

- **Çoklu Yönetici (Multi-Admin) & Kapalı Giriş (Supabase Auth + RLS):**
  - Ana giriş ekranında herkese açık kayıt yoktur; tüm hesaplar **yalnızca Admin panelinden** oluşturulur.
  - Admin kullanıcı oluştururken veya düzenlerken görsel rol seçici ile **Öğretim Görevlisi** veya **Yönetici (Admin)** rolünü seçerek **birden fazla yönetici** tanımlayabilir (son yöneticinin yanlışlıkla yetkisinin düşürülmesi veritabanı seviyesinde engellenir).
  - Oluşturulan hesaplar **e-posta doğrulaması gerekmeden** hemen aktif olur; giriş bilgileri tek tıkla kopyalanıp paylaşılabilir.
- **Dinamik Akademik Yapı (Bölüm, Sınıf & Şube Yönetimi):**
  - Bölümler, Sınıflar (Örn: `Hazırlık`, `1. Sınıf`..`6. Sınıf`) ve Şubeler (Örn: `A`, `B`, `C`, `D`, `İÖ`) tamamen dinamik olarak eklenebilir, düzenlenebilir ve silinebilir.
  - Bir sınıf veya şube düzenlendiğinde ilişkili tüm öğrenci, atama ve yoklama kayıtları veritabanında (`ON UPDATE CASCADE`) otomatik güncellenir.
- **Gelişmiş Raporlama, Devamsızlık Özeti & Yönetici Düzeltme:**
  - **Yoklama Oturumları** görünümü + **Öğrenci Devamsızlık Özeti** görünümü (ayarlanabilir devamsızlık uyarı eşiğiyle riskli öğrencileri kırmızıyla vurgular ve tek tıkla `.xlsx` indirir).
  - Admin, herhangi bir yoklamanın detay modalında öğrencinin durumuna tıklayarak rapor/mazeret düzeltmesi (**Var → Yok → İzinli**) yapıp kaydedebilir.
- **Canlı Sistem Güncelleme (PWA):**
  - GitHub Pages'e yeni sürüm yüklendiğinde mobil/masaüstü kullanıcılara **"Yeni sistem güncellemesi hazır — Şimdi Güncelle"** çubuğu görünür; ayrıca üst menüdeki sürüm butonundan tek tıkla önbellek temizlenip en güncel sürüm yüklenebilir.
- **Admin Paneli:**
  - Özet KPI kartları, son yoklamalar ve bölümlere göre öğrenci dağılımı.
  - Öğrenci ekleme/düzenleme/silme, Excel şablonu indirme, satır doğrulamalı toplu Excel yükleme (`upsert`) ve filtreli listeyi `.xlsx` dışa aktarma.
  - Kullanıcı yönetimi + tek tıkla öğretim görevlisine ders/şube görevlendirme.
  - Tarih, bölüm, sınıf, şube ve hocaya göre filtrelenebilir yoklama raporları, Katılan/Devamsız/İzinli detay modalı ve tek tıkla `.xlsx` indirme.
- **Öğretim Görevlisi Paneli (Mobil Öncelikli):**
  - Yalnızca atanmış ders/şubeleri görme, tüm öğrencilerin varsayılan **"Var"** geldiği hızlı tek dokunuşla yoklama alma (**Var → Yok → İzinli**), canlı sayaç, hızlı arama ve geçmiş yoklamalar.
- **Çoklu Dil & Tam RTL:** Üst menüden anlık **TR / EN / AR** geçişi (`localStorage` kalıcılığı ve Bootstrap 5 RTL desteği).
- **PWA (Ana Ekrana Ekle):** `manifest.json` ve `sw.js` ile mobil cihazlarda tam ekran uygulama deneyimi.

---

## Kurulum ve v2 Güncelleme Rehberi

### 1. Supabase Veritabanını Kurma veya v1'den v2'ye Güncelleme

1. Supabase Dashboard'da **SQL Editor → New Query** ekranını açın.
2. [schema.sql](schema.sql) dosyasının tüm içeriğini yapıştırıp **Run** butonuna tıklayın.
   - Bu script **mevcut verilerinizi silmeden** `grades` (Sınıflar), `sections` (Şubeler) tablolarını, dinamik ilişkileri (`ON UPDATE CASCADE`) ve Admin kullanıcı yönetimi fonksiyonlarını (`admin_create_user`, `admin_update_user`, `admin_delete_user`) kurar.

### 2. İlk Admin Kullanıcısını Oluşturma (Yalnızca İlk Kurulumda)

1. Supabase Dashboard → **Authentication → Users → Add user → Create new user** ile ilk Admin hesabınızı oluşturun (*"Auto Confirm User?"* işaretli olsun).
2. **SQL Editor**'de kendi e-postanızla çalıştırın:

```sql
update public.profiles
set role = 'admin',
    full_name = 'Sistem Yöneticisi'
where email = 'admin@universite.edu.tr';
```

> Bundan sonra tüm öğretim görevlilerini ve yeni yöneticileri Supabase paneline girmeden doğrudan uygulamanın **Admin Paneli → Kullanıcılar & Atamalar → Yeni Kullanıcı Ekle** ekranından e-posta doğrulamasız oluşturabilirsiniz.

### 3. `js/config.js` Yapılandırması

`js/config.js` dosyasındaki `SUPABASE_URL` ve `SUPABASE_ANON_KEY` (publishable/anon key) alanlarının kendi Supabase projenize ait olduğundan emin olun.

### 4. GitHub Pages Yayınlama

1. Güncel dosyaları GitHub deponuzun `main` dalına yükleyin.
2. **Settings → Pages** altında **Branch: `main` / `(root)`** seçip kaydedin.
3. 1–2 dakika içinde siteniz `https://<kullanici>.github.io/uni-yoklama-sistemi/` adresinde güncellenir.
