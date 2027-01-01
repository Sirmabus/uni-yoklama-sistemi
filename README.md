# Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi

GitHub Pages üzerinde tamamen ücretsiz barındırılabilen, arka uç olarak **Supabase (PostgreSQL + Auth + RLS)** kullanan, mobil öncelikli (**PWA destekli**) ve **Türkçe / İngilizce / Arapça (tam RTL)** çok dilli yoklama takip sistemi.

---

## Özellikler

- **Rol Bazlı Yetkilendirme (Supabase Auth + RLS):**
  - **Admin Paneli:** Özet istatistikler, öğrenci ekleme/düzenleme/silme, Excel ile toplu öğrenci yükleme (`upsert`) ve şablon indirme, bölüm yönetimi, öğretim görevlilerine ders/şube atama, kapsamlı yoklama raporları ve tek tıkla `.xlsx` indirme.
  - **Öğretim Görevlisi Paneli (Mobil Öncelikli):** Yalnızca atanmış ders/şubeleri görme, tüm öğrencilerin varsayılan **"Var"** geldiği hızlı tek dokunuşla yoklama alma (**Var → Yok → İzinli**), canlı sayaç, hızlı öğrenci arama ve geçmiş yoklamaları inceleme.
- **Çoklu Dil & Tam RTL:** Üst menüden anlık **TR / EN / AR** geçişi. Arapça seçildiğinde `<html dir="rtl" lang="ar">` ve Bootstrap 5 RTL otomatik aktif olur; seçim `localStorage` içinde saklanır.
- **PWA (Ana Ekrana Ekle):** `manifest.json` ve `sw.js` sayesinde mobil cihazlarda tam ekran uygulama deneyimi.
- **Sıfır Sunucu Maliyeti:** Tamamen statik HTML/CSS/JS yapısı ile GitHub Pages + Supabase ücretsiz katmanında çalışır.

---

## Dosya Yapısı

```text
uni-yoklama-sistemi/
├── index.html          # Uygulama arayüzü (Giriş, Admin, Öğretim Görevlisi ve Modallar)
├── css/
│   └── style.css       # Modern, mobil öncelikli ve RTL uyumlu stiller
├── js/
│   ├── config.js       # Supabase URL ve Anon Key yapılandırması
│   ├── i18n.js         # TR / EN / AR çevirileri ve RTL yönetimi
│   └── app.js          # Tüm uygulama mantığı (Auth, CRUD, Excel, PWA)
├── icons/              # PWA uygulama ikonları (SVG ve PNG)
├── manifest.json       # PWA manifest dosyası
├── sw.js               # Service Worker (önbellekleme ve çevrimdışı kabuk)
├── schema.sql          # Supabase tabloları, tetikleyiciler ve RLS politikaları
└── README.md           # Kurulum ve yayınlama rehberi
```

---

## Kurulum Rehberi

### 1. Supabase Projesi Oluşturma ve Veritabanını Kurma

1. [supabase.com](https://supabase.com) üzerinden ücretsiz bir hesap açın ve **New Project** diyerek yeni bir proje oluşturun.
2. Sol menüden **SQL Editor → New Query** ekranını açın.
3. Bu projedeki `schema.sql` dosyasının tüm içeriğini kopyalayıp editöre yapıştırın ve **Run** butonuna tıklayın.
   - Bu işlem `departments`, `profiles`, `students`, `lecturer_assignments`, `attendance_sessions` tablolarını, otomatik profil tetikleyicilerini ve tüm **Row Level Security (RLS)** güvenlik kurallarını tek seferde oluşturur.
   - Örnek başlangıç bölümleri olarak `Kimya` ve `Biyoloji` otomatik eklenir.

### 2. İlk Admin Kullanıcısını Oluşturma

1. Supabase Dashboard'da **Authentication → Users → Add User → Create new user** yolunu izleyin.
2. Admin olarak kullanacağınız **E-posta** ve **Şifre** bilgisini girin, **"Auto Confirm User?"** kutusunu işaretleyip kullanıcıyı oluşturun.
3. Kullanıcı oluşturulduğunda veritabanındaki tetikleyici otomatik olarak `profiles` tablosuna kaydını (`role = 'lecturer'`) ekler.
4. Bu kullanıcıya Admin yetkisi vermek için **SQL Editor** ekranında aşağıdaki sorguyu kendi e-posta adresinizle çalıştırın:

```sql
update public.profiles
set role = 'admin',
    full_name = 'Sistem Yöneticisi'
where email = 'admin@universite.edu.tr';
```

> **Not:** Yeni öğretim görevlilerini ister **Authentication → Users** panelinden ekleyebilir, isterseniz hocaların giriş ekranındaki **"Öğretim Görevlisi Kaydı"** sekmesinden kendi hesaplarını oluşturmalarını sağlayabilirsiniz. Yeni kayıtlar güvenlik gereği her zaman `lecturer` rolüyle açılır.

### 3. `js/config.js` Dosyasını Yapılandırma

1. Supabase Dashboard'da **Project Settings → API** bölümüne gidin.
2. **Project URL** ve **Project API keys → `anon` `public`** anahtarını kopyalayın.
3. `js/config.js` dosyasını açıp ilgili alanları güncelleyin:

```javascript
window.APP_CONFIG = {
  SUPABASE_URL: 'https://xxxxxxxxxxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  DEFAULT_LANG: 'tr',
  APP_VERSION: '1.0.0'
};
```

> **Güvenlik Uyarısı:** `js/config.js` içine yalnızca **`anon` (public)** anahtarını yazın. **`service_role`** anahtarını kesinlikle istemci koduna veya GitHub deposuna eklemeyin.

### 4. GitHub Pages Üzerinde Ücretsiz Yayınlama

1. GitHub'da yeni bir depo (repository) oluşturun (örneğin `uni-yoklama-sistemi`).
2. Proje dosyalarını bu depoya yükleyin:

```bash
git init
git add .
git commit -m "İlk sürüm: Üniversite Yoklama Sistemi"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADINIZ/uni-yoklama-sistemi.git
git push -u origin main
```

3. GitHub deponuzda **Settings → Pages** sekmesine gidin.
4. **Build and deployment → Source** kısmında **Deploy from a branch** seçin; Branch olarak **`main`** ve klasör olarak **`/ (root)`** seçip **Save** butonuna basın.
5. 1–2 dakika içinde siteniz şu adreste yayına girecektir:
   `https://KULLANICI_ADINIZ.github.io/uni-yoklama-sistemi/`
6. **(Önerilen)** Supabase Dashboard → **Authentication → URL Configuration** ekranına girip **Site URL** alanına GitHub Pages adresinizi ekleyin. Böylece e-posta doğrulama bağlantıları doğrudan canlı uygulamanıza yönlenir.

### 5. Telefondan Uygulama Olarak Kullanma (PWA)

- **Android (Chrome):** Siteyi açtıktan sonra üst menüdeki **"Uygulamayı Yükle"** butonuna veya tarayıcı menüsünden **"Ana ekrana ekle / Uygulamayı yükle"** seçeneğine dokunun.
- **iOS (Safari):** Alt menüdeki **Paylaş (Share)** simgesine dokunup **"Ana Ekrana Ekle"** seçeneğini seçin.

---

## Excel ile Toplu Öğrenci Yükleme Formatı

Admin panelindeki **Öğrenciler → Örnek Şablon (.xlsx)** butonundan hazır şablonu indirebilirsiniz. Excel sütun başlıkları aşağıdaki gibi olmalıdır:

| StudentNo | FullName | Department | Grade | Section |
| --- | --- | --- | --- | --- |
| 20240001 | Ahmet Yılmaz | Kimya | 1 | A |
| 20240002 | Zeynep Kaya | Kimya | 1 | A |
| 20240003 | Mehmet Demir | Biyoloji | 2 | B |

- `Grade`: `1`, `2`, `3` veya `4` olmalıdır.
- `Section`: `A`, `B` veya `C` olmalıdır.
- Sistemde zaten kayıtlı olan bir `StudentNo` tekrar yüklenirse mevcut kayıt otomatik olarak güncellenir (`upsert`).
