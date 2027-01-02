# Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi (v3.1)

*Created by **Muhammed YILMAZ***

GitHub Pages üzerinde tamamen ücretsiz barındırılabilen, arka uç olarak **Supabase (PostgreSQL + Auth + RLS)** kullanan, mobil öncelikli (**PWA destekli**) ve **Türkçe / İngilizce / Arapça (tam RTL)** çok dilli yoklama takip sistemi.

---

## Özellikler

- **Resmi Devamsızlık Uyarı Tutanağı & Raporu (TR / EN / AR + RTL PDF):**
  - Devamsızlık yapan her öğrenci için tek tıkla resmi **Devamsızlık Uyarı Tutanağı** oluşturulur (Öğrenci Devamsızlık Özeti ve Öğrenciler tablosundan erişilebilir).
  - Tutanak dili belge içinden anlık olarak **Türkçe, İngilizce veya Arapça (tam RTL)** seçilebilir; uyarı derecesi (**1. Uyarı / Kesin Uyarı / Devamsızlık Sınırı Aşıldı**), resmi uyarı metni, tarih sırasıyla tüm devamsızlık/izin dökümü ve yetkili/öğrenci imza alanları otomatik doldurulur.
  - Tek tıkla **A4 Yazdır / PDF Kaydet**, **Metni Kopyala**, **Tutanak (.xlsx)** ve **Riskli Öğrenciler İçin Toplu Tutanak Yazdır** özellikleri bulunur.
- **Kullanıcı Adı (`username`) ile Giriş & Çoklu Yönetici (Multi-Admin):**
  - E-posta zorunluluğu olmadan doğrudan **Kullanıcı Adı + Şifre** ile güvenli giriş (`resolve_login_email` ile mevcut eski e-posta hesapları da geriye dönük çalışır).
  - Admin panelinden istenen kullanıcı adı, şifre, bölüm ve rol (**Öğretim Görevlisi** veya **Yönetici**) belirlenerek anında aktif hesap açılır; giriş bilgileri tek tıkla kopyalanabilir.
- **Admin Duyuru & Mesajlaşma Sistemi:**
  - Admin istediği zaman **Tüm Öğretim Görevlilerine**, **belirli bir Bölüme** veya **tek bir Öğretim Görevlisine özel mesaj** olarak duyuru yayınlayabilir (Bilgi / Önemli / Acil öncelik + Üstte Sabitleme).
  - Öğretim görevlileri panelinde okunmamış duyuru sayacı, üst öne çıkan bildirim kartı ve **"Okundu İşaretle"** takibi bulunur; Admin her duyuruyu kaç kişinin okuduğunu görebilir.
- **Ders Notu & Gelişmiş Raporlama:**
  - Öğretim görevlileri yoklama gönderirken isteğe bağlı ders konusu/notu ekleyebilir; bu notlar Admin raporlarında, detay modalında ve Excel çıktılarında görünür.
  - **Yoklama Oturumları** + **Öğrenci Devamsızlık Özeti** (risk eşiği vurgulu) + Admin detay modalında **Var → Yok → İzinli** mazeret düzeltme + tek tıkla `.xlsx` indirme.
- **Dinamik Akademik Yapı:** Bölüm, Sınıf ve Şube ekleme/düzenleme/silme (`ON UPDATE CASCADE`).
- **Canlı Sistem Güncelleme (PWA):** Yeni sürüm algılandığında otomatik güncelleme çubuğu ve üst menüden tek tıkla önbellek yenileme.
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
