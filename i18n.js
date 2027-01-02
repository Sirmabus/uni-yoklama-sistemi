/**
 * Çoklu Dil (TR / EN / AR) ve Tam RTL Yönetim Modülü (v2)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'uni_attendance_lang';
  const BOOTSTRAP_LTR = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
  const BOOTSTRAP_RTL = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css';

  const LOCALES = {
    tr: 'tr-TR',
    en: 'en-US',
    ar: 'ar-EG-u-nu-latn'
  };

  const TRANSLATIONS = {
    tr: {
      app_title: 'Üniversite Yoklama Sistemi',
      app_short_title: 'UniYoklama',
      app_subtitle: 'Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi',
      install_app: 'Uygulamayı Yükle',
      logout: 'Çıkış Yap',
      refresh: 'Yenile',
      loading: 'Yükleniyor...',
      saving: 'Kaydediliyor...',
      save: 'Kaydet',
      cancel: 'İptal',
      close: 'Kapat',
      delete: 'Sil',
      edit: 'Düzenle',
      add: 'Ekle',
      search: 'Ara',
      filter: 'Filtrele',
      reset: 'Sıfırla',
      actions: 'İşlemler',
      all: 'Tümü',
      none: 'Yok',
      yes: 'Evet',
      no: 'Hayır',
      confirm: 'Onayla',
      back: 'Geri',
      details: 'Detay',
      download_excel: 'Excel İndir',
      no_data: 'Kayıt bulunamadı.',
      config_warning_title: 'Supabase Yapılandırması Gerekli',
      config_warning_body: 'Sistemi kullanabilmek için js/config.js dosyasına Supabase Project URL ve Anon Key bilgilerinizi girin.',

      // Roles
      role_admin: 'Yönetici',
      role_lecturer: 'Öğretim Görevlisi',
      all_roles: 'Tüm Roller',

      // Auth (Username + Password Sign-In)
      auth_username: 'Kullanıcı Adı',
      auth_username_placeholder: 'Örn: ahmet.hoca',
      auth_username_hint: 'En az 3 karakter: İngilizce harf, rakam, nokta (.), alt çizgi (_) veya tire (-).',
      auth_email: 'E-posta Adresi',
      auth_email_placeholder: 'ad.soyad@universite.edu.tr',
      auth_password: 'Şifre',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'Ad Soyad',
      auth_full_name_placeholder: 'Dr. Öğr. Üyesi Ayşe Yılmaz',
      auth_signin_btn: 'Güvenli Giriş Yap',
      auth_admin_only_note: 'Kullanıcı adı ve şifreler yalnızca sistem yöneticisi tarafından oluşturulur. Hesabınız yoksa yöneticinizle iletişime geçin.',
      auth_err_invalid: 'Kullanıcı adı veya şifre hatalı.',
      auth_err_unconfirmed: 'Hesabınız henüz onaylanmamış. Yöneticinizden hesabınızı güncellemesini isteyin.',
      auth_err_password_len: 'Şifre en az 6 karakter olmalıdır.',
      auth_err_profile_missing: 'Kullanıcı profili bulunamadı. Lütfen schema.sql dosyasının çalıştırıldığından emin olun.',
      auth_welcome: 'Hoş geldiniz, {name}!',
      auth_logged_out: 'Oturumunuz güvenli şekilde kapatıldı.',

      // Admin Navigation
      nav_dashboard: 'Özet',
      nav_students: 'Öğrenciler',
      nav_academic: 'Bölüm, Sınıf & Şube',
      nav_users_assign: 'Kullanıcılar & Atamalar',
      nav_announcements: 'Duyurular & Mesajlar',
      nav_reports: 'Yoklama Raporları',

      // Admin Dashboard
      kpi_total_students: 'Toplam Öğrenci',
      kpi_total_lecturers: 'Öğretim Görevlisi',
      kpi_total_departments: 'Bölüm Sayısı',
      kpi_today_sessions: 'Bugünkü Yoklamalar',
      dashboard_recent_title: 'Son Alınan Yoklamalar',
      dashboard_dept_dist_title: 'Bölümlere Göre Öğrenci Dağılımı',
      dashboard_view_all_reports: 'Tüm Raporları Gör',
      dashboard_no_recent: 'Henüz yoklama kaydı alınmamış.',
      dashboard_no_depts: 'Henüz bölüm eklenmemiş.',

      // Common Academic Fields
      department: 'Bölüm',
      departments: 'Bölümler',
      select_department: 'Bölüm Seçin',
      all_departments: 'Tüm Bölümler',
      grade: 'Sınıf',
      grades: 'Sınıflar',
      select_grade: 'Sınıf Seçin',
      all_grades: 'Tüm Sınıflar',
      grade_label: '{n}. Sınıf',
      section: 'Şube',
      sections: 'Şubeler',
      select_section: 'Şube Seçin',
      all_sections: 'Tüm Şubeler',
      section_label: '{s} Şubesi',
      sort_order: 'Sıra',
      student_no: 'Öğrenci No',
      full_name: 'Ad Soyad',
      course_name: 'Ders Adı',
      course_placeholder: 'Örn: Organik Kimya I',
      lecturer: 'Öğretim Görevlisi',
      select_lecturer: 'Öğretim Görevlisi Seçin',
      all_lecturers: 'Tüm Öğretim Görevlileri',
      date_time: 'Tarih / Saat',
      status: 'Durum',
      attendance_rate: 'Katılım',

      // Attendance Statuses
      status_present: 'Var',
      status_absent: 'Yok',
      status_excused: 'İzinli',
      present_students: 'Katılanlar',
      absent_students: 'Devamsızlar',
      excused_students: 'İzinliler',
      total_students_count: 'Toplam',

      // Admin Students
      students_title: 'Öğrenci Yönetimi',
      students_search_placeholder: 'Öğrenci no veya ad soyad ara...',
      students_add_btn: 'Yeni Öğrenci',
      students_template_btn: 'Örnek Şablon (.xlsx)',
      students_import_btn: 'Excel İle Yükle',
      students_export_btn: 'Listeyi İndir',
      students_count_badge: '{count} öğrenci',
      student_modal_add: 'Yeni Öğrenci Ekle',
      student_modal_edit: 'Öğrenci Bilgilerini Düzenle',
      student_saved: 'Öğrenci bilgileri kaydedildi.',
      student_deleted: 'Öğrenci kaydı silindi.',
      student_delete_confirm: '"{name}" ({no}) adlı öğrenciyi silmek istediğinize emin misiniz?',
      student_err_duplicate: 'Bu öğrenci numarası zaten kayıtlı.',
      pagination_info: '{start}-{end} / {total}',
      prev_page: 'Önceki',
      next_page: 'Sonraki',

      // Excel Import Modal
      import_modal_title: 'Excel İle Toplu Öğrenci Yükleme',
      import_help_text: 'Sütun başlıkları StudentNo, FullName, Department, Grade ve Section olmalıdır. Mevcut öğrenci numaraları otomatik güncellenir (upsert).',
      import_file_label: 'Excel Dosyası Seçin (.xlsx, .xls, .csv)',
      import_auto_create_missing: 'Listede sistemde tanımlı olmayan bölüm, sınıf veya şube varsa otomatik oluştur',
      import_preview_valid: 'Geçerli satır: {count}',
      import_preview_invalid: 'Hatalı satır: {count}',
      import_confirm_btn: '{count} Öğrenciyi Aktar',
      import_no_rows: 'Dosyada içe aktarılacak geçerli satır bulunamadı.',
      import_success: '{count} öğrenci başarıyla veritabanına aktarıldı.',
      import_err_row_missing: 'Satır {row}: Zorunlu alan eksik.',
      import_err_dept_unknown: 'Satır {row}: "{val}" bölümü sistemde tanımlı değil.',
      import_err_grade_unknown: 'Satır {row}: "{val}" sınıfı sistemde tanımlı değil.',
      import_err_section_unknown: 'Satır {row}: "{val}" şubesi sistemde tanımlı değil.',
      template_downloaded: 'Örnek Excel şablonu indirildi.',

      // Admin Academic Structure (Departments, Grades, Sections)
      dept_mgmt_title: 'Bölüm Yönetimi',
      dept_name_placeholder: 'Yeni bölüm adı (Örn: Fizik)',
      dept_add_btn: 'Ekle',
      dept_modal_edit: 'Bölümü Düzenle',
      dept_added: 'Bölüm eklendi.',
      dept_updated: 'Bölüm güncellendi.',
      dept_deleted: 'Bölüm silindi.',
      dept_delete_confirm: '"{name}" bölümünü silmek istediğinize emin misiniz?',
      dept_err_duplicate: 'Bu isimde bir bölüm zaten mevcut.',
      dept_err_in_use: 'Bu bölüme kayıtlı öğrenciler veya yoklamalar bulunduğu için silinemez.',

      grades_mgmt_title: 'Sınıf Yönetimi',
      grade_code: 'Sınıf Kodu',
      grade_code_placeholder: 'Örn: 5 veya Hazırlık',
      grade_name: 'Görünen Ad',
      grade_name_placeholder: 'Örn: 5. Sınıf',
      grade_add_btn: 'Sınıf Ekle',
      grade_modal_add: 'Yeni Sınıf Ekle',
      grade_modal_edit: 'Sınıfı Düzenle',
      grade_added: 'Sınıf eklendi.',
      grade_updated: 'Sınıf güncellendi.',
      grade_deleted: 'Sınıf silindi.',
      grade_delete_confirm: '"{name}" sınıfını silmek istediğinize emin misiniz?',
      grade_err_duplicate: 'Bu sınıf kodu zaten mevcut.',
      grade_err_in_use: 'Bu sınıfa kayıtlı öğrenciler, atamalar veya yoklamalar bulunduğu için silinemez.',
      grades_empty: 'Henüz sınıf tanımlanmamış.',

      sections_mgmt_title: 'Şube Yönetimi',
      section_name_placeholder: 'Yeni şube (Örn: D veya İÖ)',
      section_add_btn: 'Şube Ekle',
      section_modal_add: 'Yeni Şube Ekle',
      section_modal_edit: 'Şubeyi Düzenle',
      section_added: 'Şube eklendi.',
      section_updated: 'Şube güncellendi.',
      section_deleted: 'Şube silindi.',
      section_delete_confirm: '"{name}" şubesini silmek istediğinize emin misiniz?',
      section_err_duplicate: 'Bu şube adı zaten mevcut.',
      section_err_in_use: 'Bu şubeye kayıtlı öğrenciler, atamalar veya yoklamalar bulunduğu için silinemez.',
      sections_empty: 'Henüz şube tanımlanmamış.',

      // Admin Users & Course Assignments
      users_mgmt_title: 'Kullanıcı Yönetimi (Öğretim Görevlileri & Yöneticiler)',
      users_mgmt_hint: 'Buradan kullanıcı adı ve şifre belirleyerek e-posta doğrulaması olmadan anında aktif hesap oluşturabilirsiniz.',
      user_add_btn: 'Yeni Kullanıcı Ekle',
      user_modal_add: 'Yeni Kullanıcı Oluştur',
      user_modal_edit: 'Kullanıcıyı Düzenle',
      user_role: 'Rol',
      user_instant_note: 'E-posta gerekmez; kullanıcı belirlediğiniz kullanıcı adı ve şifre ile anında giriş yapabilir.',
      user_password_optional_hint: 'Şifreyi değiştirmek istemiyorsanız boş bırakın (yeni şifre en az 6 karakter).',
      user_generate_pwd: 'Oluştur',
      user_created: 'Kullanıcı oluşturuldu ve anında aktif edildi.',
      user_updated: 'Kullanıcı bilgileri güncellendi.',
      user_deleted: 'Kullanıcı hesabı silindi.',
      user_delete_confirm: '"{name}" (@{username}) kullanıcısını ve bağlı ders atamalarını kalıcı olarak silmek istediğinize emin misiniz?',
      user_err_username_exists: 'Bu kullanıcı adı zaten başka bir kullanıcı tarafından kullanılıyor.',
      user_err_invalid_username: 'Geçersiz kullanıcı adı. En az 3 karakter olmalı ve yalnızca harf, rakam, ".", "_", "-" içermelidir.',
      user_self_demote_err: 'Kendi yönetici yetkinizi kaldıramazsınız.',
      user_err_self_delete: 'Kendi hesabınızı silemezsiniz.',
      user_last_admin_err: 'Sistemde en az bir yönetici bulunmalıdır.',
      user_role_lecturer_desc: 'Atandığı derslerde yoklama alır ve geçmişini görür.',
      user_role_admin_desc: 'Tam yetki: öğrenci, akademik yapı, yeni yönetici, duyuru ve tüm raporlar.',
      user_admin_warning: 'Bu kullanıcı tam Yönetici (Admin) yetkisine sahip olacak. Sistemde birden fazla yönetici tanımlayabilirsiniz.',
      users_role_summary: 'Yönetici: {admins} • Öğretim Görevlisi: {lecturers}',
      user_creds_ready_title: 'Kullanıcı oluşturuldu! Giriş bilgilerini paylaşabilirsiniz:',
      user_copy_creds: 'Bilgileri Kopyala',
      user_creds_copied: 'Giriş bilgileri panoya kopyalandı!',
      user_search_placeholder: 'Ad soyad veya kullanıcı adı ara...',
      user_quick_assign: 'Görevlendir',
      user_send_message: 'Mesaj',
      user_assigned_count: '{count} ders',

      // Announcements & Messaging
      ann_title: 'Duyuru & Mesaj Yönetimi',
      ann_new_btn: 'Yeni Duyuru / Mesaj',
      ann_modal_add: 'Yeni Duyuru / Mesaj Gönder',
      ann_modal_edit: 'Duyuruyu Düzenle',
      ann_field_title: 'Başlık',
      ann_field_title_ph: 'Örn: Vize Haftası Yoklama Bilgilendirmesi',
      ann_field_message: 'Mesaj İçeriği',
      ann_field_message_ph: 'Öğretim görevlilerine iletmek istediğiniz duyuru veya mesajı yazın...',
      ann_field_target: 'Hedef Kitle',
      ann_target_all: 'Tüm Öğretim Görevlileri',
      ann_target_department: 'Belirli Bölüm',
      ann_target_user: 'Belirli Kullanıcı (Özel Mesaj)',
      ann_field_priority: 'Öncelik',
      ann_priority_info: 'Bilgi',
      ann_priority_important: 'Önemli',
      ann_priority_urgent: 'Acil',
      ann_field_pin: 'Üstte sabitle (Öne çıkar)',
      ann_send_btn: 'Yayınla / Gönder',
      ann_saved: 'Duyuru / mesaj başarıyla yayınlandı.',
      ann_updated: 'Duyuru güncellendi.',
      ann_deleted: 'Duyuru silindi.',
      ann_delete_confirm: '"{title}" duyurusunu silmek istediğinize emin misiniz?',
      ann_empty: 'Henüz yayınlanmış duyuru veya mesaj bulunmuyor.',
      ann_read_count: '{count} kişi okudu',
      ann_mark_read: 'Okundu İşaretle',
      ann_read_badge: 'Okundu',
      ann_new_badge: 'Yeni',
      ann_direct_badge: 'Özel Mesaj',
      ann_pinned_badge: 'Sabit',
      ann_marked_read: 'Duyuru okundu olarak işaretlendi.',
      ann_banner_more: 'Tümünü Gör',

      assign_mgmt_title: 'Öğretim Görevlisi Ders / Şube Görevlendirme',
      assign_btn: 'Görevlendir',
      assign_list_title: 'Aktif Ders Atamaları',
      assign_added: 'Ders ve şube ataması kaydedildi.',
      assign_deleted: 'Atama kaldırıldı.',
      assign_delete_confirm: '{lecturer} için "{course}" ({dept} {grade}-{section}) atamasını kaldırmak istiyor musunuz?',
      assign_err_duplicate: 'Bu öğretim görevlisine aynı ders ve şube zaten atanmış.',
      assign_empty: 'Henüz ders/şube ataması yapılmamış.',

      // Admin Reports
      reports_title: 'Yoklama Raporları',
      reports_view_sessions: 'Yoklama Oturumları',
      reports_view_absences: 'Öğrenci Devamsızlık Özeti',
      absence_threshold_label: 'Uyarı Eşiği (Yok ≥)',
      absence_export_btn: 'Devamsızlık Özeti (.xlsx)',
      absence_sessions_col: 'Oturum',
      absence_risk_badge: 'Riskli',
      absence_ok_badge: 'Normal',
      absence_summary_badge: '{total} öğrenci • {risk} riskli',
      absence_empty: 'Seçili filtrelerde hesaplanacak yoklama oturumu bulunamadı.',

      // Official Absence Warning Report (Tutanak)
      tutanak_btn: 'Tutanak',
      tutanak_modal_title: 'Devamsızlık Uyarı Tutanağı ve Raporu',
      tutanak_doc_title: 'DEVAMSIZLIK UYARI TUTANAĞI VE RAPORU',
      tutanak_doc_subtitle: 'Resmi Öğrenci Devamsızlık Bildirim Belgesi',
      tutanak_default_institution: 'Üniversite Öğrenci İşleri / Dekanlık',
      tutanak_institution_label: 'Kurum / Fakülte Adı',
      tutanak_officer_label: 'Düzenleyen Yetkili',
      tutanak_doc_lang_label: 'Tutanak Dili',
      tutanak_warning_level_label: 'Uyarı Derecesi',
      tutanak_level_first: '1. Uyarı (Bilgilendirme)',
      tutanak_level_final: 'Kesin Uyarı (Sınırda)',
      tutanak_level_exceeded: 'Devamsızlık Sınırı Aşıldı',
      tutanak_ref_no: 'Belge No',
      tutanak_issue_date: 'Düzenleme Tarihi',
      tutanak_student_info: 'Öğrenci Bilgileri',
      tutanak_attendance_summary: 'Devam / Devamsızlık Özeti',
      tutanak_warning_heading: 'Resmi Uyarı Metni',
      tutanak_warning_body_first: 'Sayın {name} (Öğrenci No: {no}), {dept} bölümü {class} öğrencisi olarak mevcut yoklama kayıtlarına göre toplam {total} ders oturumundan {absent} oturuma mazeretsiz katılmadığınız (izinli: {excused}, katılım oranı: %{rate}) tespit edilmiştir. Üniversite eğitim-öğretim yönetmeliği gereğince derslere düzenli devam etmeniz hususunda tarafınıza birinci uyarı yapılmaktadır.',
      tutanak_warning_body_final: 'Sayın {name} (Öğrenci No: {no}), {dept} bölümü {class} öğrencisi olarak mevcut yoklama kayıtlarına göre toplam {total} ders oturumundan {absent} oturuma mazeretsiz katılmadığınız (izinli: {excused}, katılım oranı: %{rate}) tespit edilmiştir. Devamsızlık sınırına ulaştığınızdan dolayı bu kesin uyarı tutanağı düzenlenmiştir. Devamsızlığınızın devam etmesi halinde ilgili ders(ler)den devamsızlıktan başarısız sayılacağınız tarafınıza önemle tebliğ olunur.',
      tutanak_warning_body_exceeded: 'Sayın {name} (Öğrenci No: {no}), {dept} bölümü {class} öğrencisi olarak mevcut yoklama kayıtlarına göre toplam {total} ders oturumundan {absent} oturuma mazeretsiz katılmadığınız (izinli: {excused}, katılım oranı: %{rate}) tespit edilmiştir. Üniversite yönetmeliğinde belirlenen devamsızlık sınırını aştığınız bu tutanak ile kayıt altına alınmıştır. Gerekli resmi işlemler için bölüm başkanlığı veya öğrenci işlerine başvurmanız tarafınıza tebliğ olunur.',
      tutanak_custom_note_label: 'Ek Açıklama / Özel Uyarı Notu (İsteğe bağlı)',
      tutanak_custom_note_ph: 'Tutanağa eklemek istediğiniz özel bir uyarı veya karar notu yazabilirsiniz...',
      tutanak_missed_table_title: 'Devamsızlık ve İzin Kayıt Dökümü',
      tutanak_no_missed_rows: 'Seçili filtre aralığında devamsızlık veya izin kaydı bulunmamaktadır.',
      tutanak_sig_officer: 'Tebliğ Eden / Yetkili',
      tutanak_sig_student: 'Tebellüğ Eden / Öğrenci',
      tutanak_sig_line: 'İmza / Tarih',
      tutanak_print_pdf: 'Yazdır / PDF Kaydet',
      tutanak_copy_text: 'Metni Kopyala',
      tutanak_export_excel: 'Tutanak (.xlsx)',
      tutanak_copied: 'Uyarı tutanağı metni panoya kopyalandı!',
      tutanak_bulk_print_btn: 'Riskli Tutanakları Yazdır',
      tutanak_bulk_none: 'Belirlenen uyarı eşiğinde (riskli) devamsız öğrenci bulunamadı.',
      tutanak_popup_blocked: 'Yazdırma penceresi tarayıcı tarafından engellendi. Lütfen açılır pencerelere izin verin.',
      tutanak_no_records_student: 'Bu öğrenci için henüz kayıtlı yoklama oturumu bulunmamaktadır.',
      filter_date_from: 'Başlangıç Tarihi',
      filter_date_to: 'Bitiş Tarihi',
      quick_today: 'Bugün',
      quick_week: 'Son 7 Gün',
      quick_month: 'Bu Ay',
      quick_all: 'Tümü',
      reports_export_all: 'Raporu Excel İndir',
      reports_summary_badge: '{count} yoklama • Ort. Katılım %{rate}',
      reports_empty: 'Seçilen filtrelere uygun yoklama kaydı bulunamadı.',
      report_delete_confirm: '"{course}" dersine ait bu yoklama kaydını kalıcı olarak silmek istediğinize emin misiniz?',
      report_deleted: 'Yoklama kaydı silindi.',
      excel_exported: 'Excel raporu başarıyla indirildi.',

      // Attendance Detail Modal
      detail_modal_title: 'Yoklama Detayı',
      detail_tab_all: 'Tümü ({count})',
      detail_tab_present: 'Katılanlar ({count})',
      detail_tab_absent: 'Devamsızlar ({count})',
      detail_tab_excused: 'İzinliler ({count})',
      detail_empty_tab: 'Bu kategoride öğrenci yok.',
      detail_export_btn: 'Bu Yoklamayı Excel İndir',
      detail_admin_edit_hint: 'Yönetici Düzenleme: Rapor veya mazeret düzeltmesi için öğrencinin durum etiketine tıklayın.',
      detail_save_changes: 'Değişiklikleri Kaydet',
      detail_changes_saved: 'Yoklama kaydı başarıyla güncellendi.',

      // System Updates
      system_update_available: 'Yeni sistem güncellemesi hazır!',
      system_update_now: 'Şimdi Güncelle',
      system_update_btn: 'Sistemi Güncelle',
      system_checking_update: 'Güncellemeler kontrol ediliyor...',
      system_up_to_date: 'Sistem en güncel sürümde (v{version}).',
      system_reloading: 'Önbellek temizlendi, en güncel sürüm yükleniyor...',

      // Lecturer Panel
      lecturer_tab_take: 'Yoklama Al',
      lecturer_tab_history: 'Geçmiş Yoklamalarım',
      lecturer_tab_announcements: 'Duyurular',
      session_notes_label: 'Ders Konusu / Notu (İsteğe bağlı)',
      session_notes_placeholder: 'Örn: Hafta 5 - Laboratuvar Uygulaması',
      session_note_prefix: 'Not',
      lecturer_select_title: 'Atanmış Ders ve Şubeleriniz',
      lecturer_select_subtitle: 'Hızlı yoklama başlatmak için ders kartına dokunun.',
      lecturer_no_assignments_title: 'Henüz Ders Ataması Yok',
      lecturer_no_assignments_body: 'Size henüz herhangi bir bölüm, sınıf veya şube atanmamış. Lütfen sistem yöneticinizle iletişime geçin.',
      lecturer_start_btn: 'Yoklama Başlat',
      lecturer_hint_banner: 'Hızlı Yoklama: Tüm öğrenciler varsayılan "Var" gelir. Gelmeyenin satırına dokunarak "Yok" veya "İzinli" yapın.',
      lecturer_search_student: 'Öğrenci adı veya numarası ile hızlı ara...',
      lecturer_reset_all: 'Tümünü Var Yap',
      lecturer_submit_btn: 'Yoklamayı Gönder',
      lecturer_no_students: 'Bu şubede kayıtlı öğrenci bulunamadı.',
      lecturer_confirm_title: 'Yoklama Gönderim Onayı',
      lecturer_confirm_msg: 'Aşağıdaki özetle yoklama kaydedilecektir. Onaylıyor musunuz?',
      lecturer_absent_list_label: 'Yok / İzinli İşaretlenen Öğrenciler',
      lecturer_all_present_note: 'Tüm öğrenciler "Var" olarak işaretlendi.',
      lecturer_submit_success: 'Yoklama başarıyla kaydedildi ve yönetici paneline iletildi!',
      lecturer_history_title: 'Gönderdiğim Yoklamalar',
      lecturer_history_empty: 'Henüz gönderdiğiniz bir yoklama kaydı bulunmamaktadır.',
      lecturer_change_class: 'Derslerim',

      // Generic / Errors
      err_generic: 'Bir hata oluştu: {msg}',
      err_network: 'Sunucuya bağlanılamadı. İnternet bağlantınızı ve Supabase ayarlarınızı kontrol edin.',
      err_required: 'Lütfen tüm zorunlu alanları doldurun.'
    },

    en: {
      app_title: 'University Attendance System',
      app_short_title: 'UniAttend',
      app_subtitle: 'University Student Attendance & Absence Tracking System',
      install_app: 'Install App',
      logout: 'Sign Out',
      refresh: 'Refresh',
      loading: 'Loading...',
      saving: 'Saving...',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      search: 'Search',
      filter: 'Filter',
      reset: 'Reset',
      actions: 'Actions',
      all: 'All',
      none: 'None',
      yes: 'Yes',
      no: 'No',
      confirm: 'Confirm',
      back: 'Back',
      details: 'Details',
      download_excel: 'Export Excel',
      no_data: 'No records found.',
      config_warning_title: 'Supabase Configuration Required',
      config_warning_body: 'Enter your Supabase Project URL and Anon Key in js/config.js to connect the application.',

      // Roles
      role_admin: 'Admin',
      role_lecturer: 'Lecturer',
      all_roles: 'All Roles',

      // Auth
      auth_username: 'Username',
      auth_username_placeholder: 'e.g., john.smith',
      auth_username_hint: 'At least 3 characters: letters, numbers, dot (.), underscore (_), or hyphen (-).',
      auth_email: 'Email Address',
      auth_email_placeholder: 'name@university.edu',
      auth_password: 'Password',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'Full Name',
      auth_full_name_placeholder: 'Dr. Jane Smith',
      auth_signin_btn: 'Sign In Securely',
      auth_admin_only_note: 'Usernames and passwords are created directly by the system administrator. Contact your admin if you need an account.',
      auth_err_invalid: 'Invalid username or password.',
      auth_err_unconfirmed: 'Your account is not confirmed. Please ask your administrator to update your account.',
      auth_err_password_len: 'Password must be at least 6 characters long.',
      auth_err_profile_missing: 'User profile not found. Please ensure schema.sql has been executed.',
      auth_welcome: 'Welcome, {name}!',
      auth_logged_out: 'You have been signed out securely.',

      // Admin Navigation
      nav_dashboard: 'Dashboard',
      nav_students: 'Students',
      nav_academic: 'Departments, Grades & Sections',
      nav_users_assign: 'Users & Assignments',
      nav_announcements: 'Announcements',
      nav_reports: 'Attendance Reports',

      // Admin Dashboard
      kpi_total_students: 'Total Students',
      kpi_total_lecturers: 'Total Lecturers',
      kpi_total_departments: 'Departments',
      kpi_today_sessions: "Today's Sessions",
      dashboard_recent_title: 'Recent Attendance Sessions',
      dashboard_dept_dist_title: 'Students by Department',
      dashboard_view_all_reports: 'View All Reports',
      dashboard_no_recent: 'No attendance sessions recorded yet.',
      dashboard_no_depts: 'No departments added yet.',

      // Common Academic Fields
      department: 'Department',
      departments: 'Departments',
      select_department: 'Select Department',
      all_departments: 'All Departments',
      grade: 'Grade',
      grades: 'Grades',
      select_grade: 'Select Grade',
      all_grades: 'All Grades',
      grade_label: 'Grade {n}',
      section: 'Section',
      sections: 'Sections',
      select_section: 'Select Section',
      all_sections: 'All Sections',
      section_label: 'Section {s}',
      sort_order: 'Order',
      student_no: 'Student No',
      full_name: 'Full Name',
      course_name: 'Course Name',
      course_placeholder: 'e.g., Organic Chemistry I',
      lecturer: 'Lecturer',
      select_lecturer: 'Select Lecturer',
      all_lecturers: 'All Lecturers',
      date_time: 'Date / Time',
      status: 'Status',
      attendance_rate: 'Attendance',

      // Attendance Statuses
      status_present: 'Present',
      status_absent: 'Absent',
      status_excused: 'Excused',
      present_students: 'Present',
      absent_students: 'Absent',
      excused_students: 'Excused',
      total_students_count: 'Total',

      // Admin Students
      students_title: 'Student Management',
      students_search_placeholder: 'Search by student no or name...',
      students_add_btn: 'Add Student',
      students_template_btn: 'Sample Template (.xlsx)',
      students_import_btn: 'Import Excel',
      students_export_btn: 'Export List',
      students_count_badge: '{count} students',
      student_modal_add: 'Add New Student',
      student_modal_edit: 'Edit Student Details',
      student_saved: 'Student saved successfully.',
      student_deleted: 'Student deleted.',
      student_delete_confirm: 'Are you sure you want to delete "{name}" ({no})?',
      student_err_duplicate: 'This student number already exists.',
      pagination_info: '{start}-{end} of {total}',
      prev_page: 'Previous',
      next_page: 'Next',

      // Excel Import Modal
      import_modal_title: 'Bulk Import Students from Excel',
      import_help_text: 'Required columns: StudentNo, FullName, Department, Grade, and Section. Existing student numbers are updated automatically (upsert).',
      import_file_label: 'Choose Excel File (.xlsx, .xls, .csv)',
      import_auto_create_missing: 'Automatically create any missing department, grade, or section',
      import_preview_valid: 'Valid rows: {count}',
      import_preview_invalid: 'Invalid rows: {count}',
      import_confirm_btn: 'Import {count} Students',
      import_no_rows: 'No valid rows found in the selected file.',
      import_success: '{count} students imported successfully.',
      import_err_row_missing: 'Row {row}: Missing required field.',
      import_err_dept_unknown: 'Row {row}: Department "{val}" is not defined.',
      import_err_grade_unknown: 'Row {row}: Grade "{val}" is not defined.',
      import_err_section_unknown: 'Row {row}: Section "{val}" is not defined.',
      template_downloaded: 'Sample Excel template downloaded.',

      // Admin Academic Structure
      dept_mgmt_title: 'Departments',
      dept_name_placeholder: 'New department (e.g., Physics)',
      dept_add_btn: 'Add',
      dept_modal_edit: 'Edit Department',
      dept_added: 'Department added.',
      dept_updated: 'Department updated.',
      dept_deleted: 'Department deleted.',
      dept_delete_confirm: 'Are you sure you want to delete the "{name}" department?',
      dept_err_duplicate: 'A department with this name already exists.',
      dept_err_in_use: 'Cannot delete this department because students or attendance records reference it.',

      grades_mgmt_title: 'Grades / Years',
      grade_code: 'Grade Code',
      grade_code_placeholder: 'e.g., 5 or Prep',
      grade_name: 'Display Name',
      grade_name_placeholder: 'e.g., Grade 5',
      grade_add_btn: 'Add Grade',
      grade_modal_add: 'Add New Grade',
      grade_modal_edit: 'Edit Grade',
      grade_added: 'Grade added.',
      grade_updated: 'Grade updated.',
      grade_deleted: 'Grade deleted.',
      grade_delete_confirm: 'Are you sure you want to delete grade "{name}"?',
      grade_err_duplicate: 'A grade with this code already exists.',
      grade_err_in_use: 'Cannot delete this grade because students, assignments, or sessions reference it.',
      grades_empty: 'No grades defined yet.',

      sections_mgmt_title: 'Sections',
      section_name_placeholder: 'New section (e.g., D or Evening)',
      section_add_btn: 'Add Section',
      section_modal_add: 'Add New Section',
      section_modal_edit: 'Edit Section',
      section_added: 'Section added.',
      section_updated: 'Section updated.',
      section_deleted: 'Section deleted.',
      section_delete_confirm: 'Are you sure you want to delete section "{name}"?',
      section_err_duplicate: 'A section with this name already exists.',
      section_err_in_use: 'Cannot delete this section because students, assignments, or sessions reference it.',
      sections_empty: 'No sections defined yet.',

      // Admin Users & Assignments
      users_mgmt_title: 'User Management (Lecturers & Admins)',
      users_mgmt_hint: 'Create instantly active accounts with a custom username and password — no email verification needed.',
      user_add_btn: 'Add User',
      user_modal_add: 'Create New User',
      user_modal_edit: 'Edit User',
      user_role: 'Role',
      user_instant_note: 'No email needed — the user can sign in immediately with the username and password you assign.',
      user_password_optional_hint: 'Leave blank to keep current password (min. 6 characters if changing).',
      user_generate_pwd: 'Generate',
      user_created: 'User created and activated immediately.',
      user_updated: 'User details updated.',
      user_deleted: 'User account deleted.',
      user_delete_confirm: 'Permanently delete "{name}" (@{username}) and their course assignments?',
      user_err_username_exists: 'This username is already taken.',
      user_err_invalid_username: 'Invalid username. Use at least 3 characters with letters, numbers, ".", "_", or "-".',
      user_self_demote_err: 'You cannot remove your own admin privileges.',
      user_err_self_delete: 'You cannot delete your own account.',
      user_last_admin_err: 'At least one admin account must remain in the system.',
      user_role_lecturer_desc: 'Takes attendance for assigned courses and views own history.',
      user_role_admin_desc: 'Full access: students, academic structure, co-admins, announcements, and all reports.',
      user_admin_warning: 'This user will have full Administrator (Admin) privileges. You can have multiple admins.',
      users_role_summary: 'Admins: {admins} • Lecturers: {lecturers}',
      user_creds_ready_title: 'User created! Share these login credentials:',
      user_copy_creds: 'Copy Credentials',
      user_creds_copied: 'Login credentials copied to clipboard!',
      user_search_placeholder: 'Search by name or username...',
      user_quick_assign: 'Assign',
      user_send_message: 'Message',
      user_assigned_count: '{count} courses',

      // Announcements & Messaging
      ann_title: 'Announcements & Messaging',
      ann_new_btn: 'New Announcement / Message',
      ann_modal_add: 'Publish Announcement / Message',
      ann_modal_edit: 'Edit Announcement',
      ann_field_title: 'Title',
      ann_field_title_ph: 'e.g., Midterm Week Attendance Notice',
      ann_field_message: 'Message',
      ann_field_message_ph: 'Write your announcement or direct message here...',
      ann_field_target: 'Audience',
      ann_target_all: 'All Lecturers',
      ann_target_department: 'Specific Department',
      ann_target_user: 'Specific User (Direct Message)',
      ann_field_priority: 'Priority',
      ann_priority_info: 'Info',
      ann_priority_important: 'Important',
      ann_priority_urgent: 'Urgent',
      ann_field_pin: 'Pin to top',
      ann_send_btn: 'Publish / Send',
      ann_saved: 'Announcement published successfully.',
      ann_updated: 'Announcement updated.',
      ann_deleted: 'Announcement deleted.',
      ann_delete_confirm: 'Are you sure you want to delete "{title}"?',
      ann_empty: 'No announcements or messages published yet.',
      ann_read_count: 'Read by {count}',
      ann_mark_read: 'Mark as Read',
      ann_read_badge: 'Read',
      ann_new_badge: 'New',
      ann_direct_badge: 'Direct Message',
      ann_pinned_badge: 'Pinned',
      ann_marked_read: 'Announcement marked as read.',
      ann_banner_more: 'View All',

      assign_mgmt_title: 'Assign Courses & Sections to Lecturers',
      assign_btn: 'Assign',
      assign_list_title: 'Active Course Assignments',
      assign_added: 'Course assignment created.',
      assign_deleted: 'Assignment removed.',
      assign_delete_confirm: 'Remove "{course}" ({dept} {grade}-{section}) from {lecturer}?',
      assign_err_duplicate: 'This exact course and section is already assigned to the lecturer.',
      assign_empty: 'No course assignments created yet.',

      // Admin Reports
      reports_title: 'Attendance Reports',
      reports_view_sessions: 'Attendance Sessions',
      reports_view_absences: 'Student Absence Summary',
      absence_threshold_label: 'Alert Threshold (Absent ≥)',
      absence_export_btn: 'Absence Summary (.xlsx)',
      absence_sessions_col: 'Sessions',
      absence_risk_badge: 'At Risk',
      absence_ok_badge: 'Normal',
      absence_summary_badge: '{total} students • {risk} at risk',
      absence_empty: 'No attendance sessions available to summarize for these filters.',

      // Official Absence Warning Report (Tutanak)
      tutanak_btn: 'Warning Report',
      tutanak_modal_title: 'Official Absence Warning Report',
      tutanak_doc_title: 'OFFICIAL ABSENCE WARNING REPORT & RECORD',
      tutanak_doc_subtitle: 'Formal Student Attendance Notification Document',
      tutanak_default_institution: 'University Student Affairs / Dean Office',
      tutanak_institution_label: 'Institution / Faculty Name',
      tutanak_officer_label: 'Issuing Officer',
      tutanak_doc_lang_label: 'Document Language',
      tutanak_warning_level_label: 'Warning Level',
      tutanak_level_first: '1st Warning (Advisory)',
      tutanak_level_final: 'Final Warning (At Threshold)',
      tutanak_level_exceeded: 'Absence Limit Exceeded',
      tutanak_ref_no: 'Document No',
      tutanak_issue_date: 'Issue Date',
      tutanak_student_info: 'Student Information',
      tutanak_attendance_summary: 'Attendance Summary',
      tutanak_warning_heading: 'Official Warning Statement',
      tutanak_warning_body_first: 'Dear {name} (Student No: {no}), enrolled in {dept} ({class}), according to official attendance records you have missed {absent} out of {total} recorded sessions without excuse (excused: {excused}, attendance rate: {rate}%). In accordance with university academic regulations, this first formal warning is issued to remind you of mandatory class attendance.',
      tutanak_warning_body_final: 'Dear {name} (Student No: {no}), enrolled in {dept} ({class}), according to official attendance records you have missed {absent} out of {total} recorded sessions without excuse (excused: {excused}, attendance rate: {rate}%). Because you have reached the maximum absence threshold, this final warning report is hereby issued. Continued unexcused absences will result in failure due to non-attendance.',
      tutanak_warning_body_exceeded: 'Dear {name} (Student No: {no}), enrolled in {dept} ({class}), according to official attendance records you have missed {absent} out of {total} recorded sessions without excuse (excused: {excused}, attendance rate: {rate}%). This official record confirms that you have exceeded the permissible absence limit under university regulations. Please report to the Department Chair or Student Affairs Office immediately.',
      tutanak_custom_note_label: 'Additional Note / Custom Remark (Optional)',
      tutanak_custom_note_ph: 'Add any extra disciplinary note or instructions to include in the report...',
      tutanak_missed_table_title: 'Chronological Absence & Excused Record',
      tutanak_no_missed_rows: 'No absent or excused records found within the selected filter range.',
      tutanak_sig_officer: 'Issued By / Authorized Officer',
      tutanak_sig_student: 'Acknowledged By / Student',
      tutanak_sig_line: 'Signature / Date',
      tutanak_print_pdf: 'Print / Save PDF',
      tutanak_copy_text: 'Copy Text',
      tutanak_export_excel: 'Report (.xlsx)',
      tutanak_copied: 'Warning report text copied to clipboard!',
      tutanak_bulk_print_btn: 'Print At-Risk Reports',
      tutanak_bulk_none: 'No students currently meet or exceed the absence warning threshold.',
      tutanak_popup_blocked: 'Print window was blocked by the browser. Please allow pop-ups and try again.',
      tutanak_no_records_student: 'No recorded attendance sessions exist for this student yet.',
      filter_date_from: 'From Date',
      filter_date_to: 'To Date',
      quick_today: 'Today',
      quick_week: 'Last 7 Days',
      quick_month: 'This Month',
      quick_all: 'All Time',
      reports_export_all: 'Export Report (.xlsx)',
      reports_summary_badge: '{count} sessions • Avg. Attendance {rate}%',
      reports_empty: 'No attendance sessions match the selected filters.',
      report_delete_confirm: 'Permanently delete this attendance session for "{course}"?',
      report_deleted: 'Attendance session deleted.',
      excel_exported: 'Excel report downloaded successfully.',

      // Attendance Detail Modal
      detail_modal_title: 'Attendance Details',
      detail_tab_all: 'All ({count})',
      detail_tab_present: 'Present ({count})',
      detail_tab_absent: 'Absent ({count})',
      detail_tab_excused: 'Excused ({count})',
      detail_empty_tab: 'No students in this category.',
      detail_export_btn: 'Export Session (.xlsx)',
      detail_admin_edit_hint: 'Admin Edit Mode: Click any student status badge to update (e.g., Absent → Excused).',
      detail_save_changes: 'Save Changes',
      detail_changes_saved: 'Attendance session updated successfully.',

      // System Updates
      system_update_available: 'A new system update is available!',
      system_update_now: 'Update Now',
      system_update_btn: 'Update System',
      system_checking_update: 'Checking for updates...',
      system_up_to_date: 'System is up to date (v{version}).',
      system_reloading: 'Cache cleared, loading the latest version...',

      // Lecturer Panel
      lecturer_tab_take: 'Take Attendance',
      lecturer_tab_history: 'My History',
      lecturer_tab_announcements: 'Announcements',
      session_notes_label: 'Lesson Topic / Note (Optional)',
      session_notes_placeholder: 'e.g., Week 5 - Lab Practice',
      session_note_prefix: 'Note',
      lecturer_select_title: 'Your Assigned Courses & Sections',
      lecturer_select_subtitle: 'Tap a course card to start quick attendance.',
      lecturer_no_assignments_title: 'No Courses Assigned Yet',
      lecturer_no_assignments_body: 'You have not been assigned any department, grade, or section yet. Please contact your administrator.',
      lecturer_start_btn: 'Start Attendance',
      lecturer_hint_banner: 'Quick Mode: All students default to "Present". Tap any row to toggle to "Absent" or "Excused".',
      lecturer_search_student: 'Quick search by student name or number...',
      lecturer_reset_all: 'Mark All Present',
      lecturer_submit_btn: 'Submit Attendance',
      lecturer_no_students: 'No students registered in this section.',
      lecturer_confirm_title: 'Confirm Attendance Submission',
      lecturer_confirm_msg: 'The attendance session will be saved with the summary below. Proceed?',
      lecturer_absent_list_label: 'Marked Absent / Excused',
      lecturer_all_present_note: 'All students are marked as Present.',
      lecturer_submit_success: 'Attendance submitted and synced to the Admin panel!',
      lecturer_history_title: 'My Submitted Attendances',
      lecturer_history_empty: 'You have not submitted any attendance sessions yet.',
      lecturer_change_class: 'My Courses',

      // Generic / Errors
      err_generic: 'An error occurred: {msg}',
      err_network: 'Could not reach the server. Check your internet connection and Supabase config.',
      err_required: 'Please fill in all required fields.'
    },

    ar: {
      app_title: 'نظام الحضور الجامعي',
      app_short_title: 'حضور الجامعة',
      app_subtitle: 'نظام متابعة حضور وغياب طلاب الجامعة',
      install_app: 'تثبيت التطبيق',
      logout: 'تسجيل الخروج',
      refresh: 'تحديث',
      loading: 'جارٍ التحميل...',
      saving: 'جارٍ الحفظ...',
      save: 'حفظ',
      cancel: 'إلغاء',
      close: 'إغلاق',
      delete: 'حذف',
      edit: 'تعديل',
      add: 'إضافة',
      search: 'بحث',
      filter: 'تصفية',
      reset: 'إعادة ضبط',
      actions: 'الإجراءات',
      all: 'الكل',
      none: 'لا يوجد',
      yes: 'نعم',
      no: 'لا',
      confirm: 'تأكيد',
      back: 'رجوع',
      details: 'التفاصيل',
      download_excel: 'تصدير Excel',
      no_data: 'لا توجد سجلات.',
      config_warning_title: 'يلزم إعداد اتصال Supabase',
      config_warning_body: 'يرجى إدخال رابط مشروع Supabase ومفتاح Anon Key داخل ملف js/config.js لتشغيل النظام.',

      // Roles
      role_admin: 'مدير النظام',
      role_lecturer: 'عضو هيئة تدريس',
      all_roles: 'جميع الصلاحيات',

      // Auth
      auth_username: 'اسم المستخدم',
      auth_username_placeholder: 'مثال: ahmed.ali',
      auth_username_hint: '3 أحرف على الأقل: أحرف إنجليزية أو أرقام أو نقطة (.) أو شرطة (_/-).',
      auth_email: 'البريد الإلكتروني',
      auth_email_placeholder: 'name@university.edu',
      auth_password: 'كلمة المرور',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'الاسم الكامل',
      auth_full_name_placeholder: 'د. أحمد محمد العلي',
      auth_signin_btn: 'تسجيل الدخول الآمن',
      auth_admin_only_note: 'يتم إنشاء أسماء المستخدمين وكلمات المرور حصرياً من قبل مدير النظام. يرجى التواصل مع الإدارة للحصول على حساب.',
      auth_err_invalid: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
      auth_err_unconfirmed: 'لم يتم تأكيد حسابك بعد. يرجى مراجعة مدير النظام.',
      auth_err_password_len: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      auth_err_profile_missing: 'لم يتم العثور على ملف المستخدم. يرجى التأكد من تنفيذ ملف schema.sql.',
      auth_welcome: 'مرحباً بك، {name}!',
      auth_logged_out: 'تم تسجيل خروجك بنجاح.',

      // Admin Navigation
      nav_dashboard: 'لوحة المعلومات',
      nav_students: 'الطلاب',
      nav_academic: 'الأقسام والصفوف والشعب',
      nav_users_assign: 'المستخدمون والتعيينات',
      nav_announcements: 'الإعلانات والرسائل',
      nav_reports: 'تقارير الحضور',

      // Admin Dashboard
      kpi_total_students: 'إجمالي الطلاب',
      kpi_total_lecturers: 'أعضاء هيئة التدريس',
      kpi_total_departments: 'عدد الأقسام',
      kpi_today_sessions: 'جلسات الحضور اليوم',
      dashboard_recent_title: 'أحدث جلسات الحضور',
      dashboard_dept_dist_title: 'توزيع الطلاب حسب الأقسام',
      dashboard_view_all_reports: 'عرض جميع التقارير',
      dashboard_no_recent: 'لم يتم تسجيل أي جلسة حضور حتى الآن.',
      dashboard_no_depts: 'لم يتم إضافة أقسام بعد.',

      // Common Academic Fields
      department: 'القسم',
      departments: 'الأقسام',
      select_department: 'اختر القسم',
      all_departments: 'جميع الأقسام',
      grade: 'السنة الدراسية',
      grades: 'السنوات الدراسية',
      select_grade: 'اختر السنة',
      all_grades: 'جميع السنوات',
      grade_label: 'السنة {n}',
      section: 'الشعبة',
      sections: 'الشعب',
      select_section: 'اختر الشعبة',
      all_sections: 'جميع الشعب',
      section_label: 'الشعبة {s}',
      sort_order: 'الترتيب',
      student_no: 'الرقم الجامعي',
      full_name: 'الاسم الكامل',
      course_name: 'اسم المادة',
      course_placeholder: 'مثال: الكيمياء العضوية 1',
      lecturer: 'عضو هيئة التدريس',
      select_lecturer: 'اختر عضو هيئة التدريس',
      all_lecturers: 'جميع أعضاء هيئة التدريس',
      date_time: 'التاريخ والوقت',
      status: 'الحالة',
      attendance_rate: 'نسبة الحضور',

      // Attendance Statuses
      status_present: 'حاضر',
      status_absent: 'غائب',
      status_excused: 'معذور',
      present_students: 'الحاضرون',
      absent_students: 'الغائبون',
      excused_students: 'المعذورون',
      total_students_count: 'الإجمالي',

      // Admin Students
      students_title: 'إدارة الطلاب',
      students_search_placeholder: 'ابحث بالرقم الجامعي أو الاسم...',
      students_add_btn: 'طالب جديد',
      students_template_btn: 'نموذج Excel (.xlsx)',
      students_import_btn: 'استيراد من Excel',
      students_export_btn: 'تصدير القائمة',
      students_count_badge: '{count} طالب',
      student_modal_add: 'إضافة طالب جديد',
      student_modal_edit: 'تعديل بيانات الطالب',
      student_saved: 'تم حفظ بيانات الطالب بنجاح.',
      student_deleted: 'تم حذف سجل الطالب.',
      student_delete_confirm: 'هل أنت متأكد من حذف الطالب "{name}" ({no})؟',
      student_err_duplicate: 'هذا الرقم الجامعي مسجل مسبقاً.',
      pagination_info: '{start}-{end} من {total}',
      prev_page: 'السابق',
      next_page: 'التالي',

      // Excel Import Modal
      import_modal_title: 'استيراد الطلاب جماعياً عبر Excel',
      import_help_text: 'يجب أن يحتوي الملف على الأعمدة: StudentNo, FullName, Department, Grade, Section. يتم تحديث الأرقام الجامعية الموجودة تلقائياً (upsert).',
      import_file_label: 'اختر ملف Excel (.xlsx, .xls, .csv)',
      import_auto_create_missing: 'إنشاء الأقسام أو السنوات أو الشعب غير المسجلة في النظام تلقائياً',
      import_preview_valid: 'صفوف صالحة: {count}',
      import_preview_invalid: 'صفوف بها أخطاء: {count}',
      import_confirm_btn: 'استيراد {count} طالب',
      import_no_rows: 'لم يتم العثور على صفوف صالحة للاستيراد.',
      import_success: 'تم استيراد {count} طالب إلى قاعدة البيانات بنجاح.',
      import_err_row_missing: 'الصف {row}: يوجد حقل مطلوب فارغ.',
      import_err_dept_unknown: 'الصف {row}: القسم "{val}" غير مسجل في النظام.',
      import_err_grade_unknown: 'الصف {row}: السنة "{val}" غير مسجلة في النظام.',
      import_err_section_unknown: 'الصف {row}: الشعبة "{val}" غير مسجلة في النظام.',
      template_downloaded: 'تم تنزيل نموذج Excel بنجاح.',

      // Admin Academic Structure
      dept_mgmt_title: 'إدارة الأقسام',
      dept_name_placeholder: 'اسم القسم الجديد (مثال: الفيزياء)',
      dept_add_btn: 'إضافة',
      dept_modal_edit: 'تعديل القسم',
      dept_added: 'تمت إضافة القسم بنجاح.',
      dept_updated: 'تم تحديث القسم بنجاح.',
      dept_deleted: 'تم حذف القسم.',
      dept_delete_confirm: 'هل أنت متأكد من حذف قسم "{name}"؟',
      dept_err_duplicate: 'يوجد قسم مسجل بهذا الاسم بالفعل.',
      dept_err_in_use: 'لا يمكن حذف هذا القسم لارتباطه بطلاب أو سجلات حضور.',

      grades_mgmt_title: 'إدارة السنوات الدراسية',
      grade_code: 'رمز السنة',
      grade_code_placeholder: 'مثال: 5 أو تحضيري',
      grade_name: 'الاسم الظاهر',
      grade_name_placeholder: 'مثال: السنة الخامسة',
      grade_add_btn: 'إضافة سنة',
      grade_modal_add: 'إضافة سنة دراسية جديدة',
      grade_modal_edit: 'تعديل السنة الدراسية',
      grade_added: 'تمت إضافة السنة الدراسية بنجاح.',
      grade_updated: 'تم تحديث السنة الدراسية بنجاح.',
      grade_deleted: 'تم حذف السنة الدراسية.',
      grade_delete_confirm: 'هل أنت متأكد من حذف "{name}"؟',
      grade_err_duplicate: 'رمز السنة مسجل مسبقاً.',
      grade_err_in_use: 'لا يمكن حذف هذه السنة لارتباطها بطلاب أو تعيينات أو سجلات حضور.',
      grades_empty: 'لم يتم إضافة سنوات دراسية بعد.',

      sections_mgmt_title: 'إدارة الشعب',
      section_name_placeholder: 'شعبة جديدة (مثال: D أو مسائي)',
      section_add_btn: 'إضافة شعبة',
      section_modal_add: 'إضافة شعبة جديدة',
      section_modal_edit: 'تعديل الشعبة',
      section_added: 'تمت إضافة الشعبة بنجاح.',
      section_updated: 'تم تحديث الشعبة بنجاح.',
      section_deleted: 'تم حذف الشعبة.',
      section_delete_confirm: 'هل أنت متأكد من حذف الشعبة "{name}"؟',
      section_err_duplicate: 'اسم الشعبة مسجل مسبقاً.',
      section_err_in_use: 'لا يمكن حذف هذه الشعبة لارتباطها بطلاب أو تعيينات أو سجلات حضور.',
      sections_empty: 'لم يتم إضافة شعب بعد.',

      // Admin Users & Assignments
      users_mgmt_title: 'إدارة المستخدمين (أعضاء هيئة التدريس والمدراء)',
      users_mgmt_hint: 'أنشئ حسابات فورية باسم مستخدم وكلمة مرور مباشرة دون الحاجة للبريد الإلكتروني.',
      user_add_btn: 'إضافة مستخدم جديد',
      user_modal_add: 'إنشاء مستخدم جديد',
      user_modal_edit: 'تعديل المستخدم',
      user_role: 'الصلاحية',
      user_instant_note: 'لا حاجة لبريد إلكتروني؛ يمكن للمستخدم تسجيل الدخول فوراً باسم المستخدم وكلمة المرور المحددين.',
      user_password_optional_hint: 'اتركه فارغاً للإبقاء على كلمة المرور الحالية (6 أحرف على الأقل عند التغيير).',
      user_generate_pwd: 'توليد',
      user_created: 'تم إنشاء الحساب وتفعيله فوراً.',
      user_updated: 'تم تحديث بيانات المستخدم بنجاح.',
      user_deleted: 'تم حذف حساب المستخدم نهائياً.',
      user_delete_confirm: 'هل أنت متأكد من حذف "{name}" (@{username}) وجميع تعييناته نهائياً؟',
      user_err_username_exists: 'اسم المستخدم هذا مستخدم بالفعل لحساب آخر.',
      user_err_invalid_username: 'اسم مستخدم غير صالح. يجب أن يكون 3 أحرف على الأقل بأحرف إنجليزية وأرقام و"." و"_" و"-".',
      user_self_demote_err: 'لا يمكنك إزالة صلاحية المدير من حسابك الحالي.',
      user_err_self_delete: 'لا يمكنك حذف حسابك الحالي.',
      user_last_admin_err: 'يجب أن يبقى حساب مدير واحد على الأقل في النظام.',
      user_role_lecturer_desc: 'يسجل الحضور للمواد المسندة إليه ويعرض سجلاته السابقة.',
      user_role_admin_desc: 'صلاحية كاملة: إدارة الطلاب والهيكل الأكاديمي والمدراء والإعلانات والتقارير.',
      user_admin_warning: 'سيحصل هذا المستخدم على صلاحيات مدير النظام الكاملة. يمكنك إضافة أكثر من مدير للنظام.',
      users_role_summary: 'المدراء: {admins} • أعضاء هيئة التدريس: {lecturers}',
      user_creds_ready_title: 'تم إنشاء الحساب! يمكنك مشاركة بيانات الدخول التالية:',
      user_copy_creds: 'نسخ البيانات',
      user_creds_copied: 'تم نسخ بيانات الدخول إلى الحافظة!',
      user_search_placeholder: 'ابحث بالاسم أو اسم المستخدم...',
      user_quick_assign: 'تعيين',
      user_send_message: 'رسالة',
      user_assigned_count: '{count} مواد',

      // Announcements & Messaging
      ann_title: 'إدارة الإعلانات والرسائل',
      ann_new_btn: 'إعلان / رسالة جديدة',
      ann_modal_add: 'نشر إعلان أو رسالة جديدة',
      ann_modal_edit: 'تعديل الإعلان',
      ann_field_title: 'العنوان',
      ann_field_title_ph: 'مثال: تنبيه حول الحضور في أسبوع الامتحانات',
      ann_field_message: 'نص الرسالة',
      ann_field_message_ph: 'اكتب الإعلان أو الرسالة الموجهة لأعضاء هيئة التدريس...',
      ann_field_target: 'الفئة المستهدفة',
      ann_target_all: 'جميع أعضاء هيئة التدريس',
      ann_target_department: 'قسم محدد',
      ann_target_user: 'مستخدم محدد (رسالة خاصة)',
      ann_field_priority: 'الأولوية',
      ann_priority_info: 'معلومة',
      ann_priority_important: 'مهم',
      ann_priority_urgent: 'عاجل',
      ann_field_pin: 'تثبيت في الأعلى',
      ann_send_btn: 'نشر / إرسال',
      ann_saved: 'تم نشر الإعلان / الرسالة بنجاح.',
      ann_updated: 'تم تحديث الإعلان.',
      ann_deleted: 'تم حذف الإعلان.',
      ann_delete_confirm: 'هل أنت متأكد من حذف إعلان "{title}"؟',
      ann_empty: 'لا توجد إعلانات أو رسائل منشورة بعد.',
      ann_read_count: 'قرأه {count}',
      ann_mark_read: 'تحديد كمقروء',
      ann_read_badge: 'مقروء',
      ann_new_badge: 'جديد',
      ann_direct_badge: 'رسالة خاصة',
      ann_pinned_badge: 'مثبّت',
      ann_marked_read: 'تم تحديد الإعلان كمقروء.',
      ann_banner_more: 'عرض الكل',

      assign_mgmt_title: 'تعيين المواد والشعب لأعضاء هيئة التدريس',
      assign_btn: 'إسناد المادة',
      assign_list_title: 'التعيينات النشطة',
      assign_added: 'تم حفظ التعيين بنجاح.',
      assign_deleted: 'تم إلغاء التعيين.',
      assign_delete_confirm: 'هل تريد إلغاء تعيين مادة "{course}" ({dept} {grade}-{section}) من {lecturer}؟',
      assign_err_duplicate: 'هذه المادة والشعبة مسندة بالفعل لنفس المحاضر.',
      assign_empty: 'لا توجد تعيينات مضافة حتى الآن.',

      // Admin Reports
      reports_title: 'تقارير الحضور والغياب',
      reports_view_sessions: 'جلسات الحضور',
      reports_view_absences: 'ملخص غياب الطلاب',
      absence_threshold_label: 'حد التنبيه (غياب ≥)',
      absence_export_btn: 'تصدير ملخص الغياب (.xlsx)',
      absence_sessions_col: 'الجلسات',
      absence_risk_badge: 'معرض للخطر',
      absence_ok_badge: 'طبيعي',
      absence_summary_badge: '{total} طالب • {risk} معرض للخطر',
      absence_empty: 'لا توجد جلسات حضور مطابقة لحساب ملخص الغياب.',

      // Official Absence Warning Report (Tutanak)
      tutanak_btn: 'محضر غياب',
      tutanak_modal_title: 'محضر وتقرير إنذار بالغياب',
      tutanak_doc_title: 'محضر وتقرير إنذار رسمي بالغياب',
      tutanak_doc_subtitle: 'وثيقة إخطار رسمية بشأن غياب الطالب الأكاديمي',
      tutanak_default_institution: 'شؤون الطلاب الجامعية / عمادة الكلية',
      tutanak_institution_label: 'اسم الجامعة / الكلية',
      tutanak_officer_label: 'المسؤول المُصدر للتقرير',
      tutanak_doc_lang_label: 'لغة المحضر',
      tutanak_warning_level_label: 'درجة الإنذار',
      tutanak_level_first: 'إنذار أول (تنبيه)',
      tutanak_level_final: 'إنذار نهائي (عند الحد الأقصى)',
      tutanak_level_exceeded: 'تجاوز حد الغياب المسموح',
      tutanak_ref_no: 'رقم الوثيقة',
      tutanak_issue_date: 'تاريخ الإصدار',
      tutanak_student_info: 'بيانات الطالب',
      tutanak_attendance_summary: 'ملخص الحضور والغياب',
      tutanak_warning_heading: 'نص الإنذار الرسمي',
      tutanak_warning_body_first: 'الطالب/ة {name} (الرقم الجامعي: {no})، المسجل/ة في قسم {dept} ({class})، استناداً إلى سجلات الحضور الرسمية تبيّن تغيّبك عن {absent} جلسة من أصل {total} جلسة دراسية دون عذر (بعذر: {excused}، نسبة الحضور: {rate}%). وعملاً بلوائح التعليم والامتحانات الجامعية، يُوجَّه إليك هذا الإنذار الأول بضرورة الالتزام بالحضور المنتظم.',
      tutanak_warning_body_final: 'الطالب/ة {name} (الرقم الجامعي: {no})، المسجل/ة في قسم {dept} ({class})، استناداً إلى سجلات الحضور الرسمية تبيّن تغيّبك عن {absent} جلسة من أصل {total} جلسة دراسية دون عذر (بعذر: {excused}، نسبة الحضور: {rate}%). ونظراً لوصولك إلى الحد الأقصى للغياب، يُحرر هذا المحضر كإنذار نهائي، وفي حال استمرار الغياب سيُعد الطالب راسباً بسبب الغياب وفق اللوائح المعمول بها.',
      tutanak_warning_body_exceeded: 'الطالب/ة {name} (الرقم الجامعي: {no})، المسجل/ة في قسم {dept} ({class})، استناداً إلى سجلات الحضور الرسمية تبيّن تغيّبك عن {absent} جلسة من أصل {total} جلسة دراسية دون عذر (بعذر: {excused}، نسبة الحضور: {rate}%). يُثبت هذا المحضر الرسمي تجاوزك الحد المسموح به للغياب حسب أنظمة الجامعة، ويُرجى مراجعة رئاسة القسم أو شؤون الطلاب فوراً لاستكمال الإجراءات النظامية.',
      tutanak_custom_note_label: 'ملاحظة إضافية / قرار خاص (اختياري)',
      tutanak_custom_note_ph: 'يمكنك كتابة ملاحظة إضافية أو توجيه رسمي لإدراجه ضمن المحضر...',
      tutanak_missed_table_title: 'كشف تفصيلي لجلسات الغياب والإذن',
      tutanak_no_missed_rows: 'لا توجد سجلات غياب أو إذن ضمن نطاق التصفية المحدد.',
      tutanak_sig_officer: 'المُبلِّغ / المسؤول المخوّل',
      tutanak_sig_student: 'المُبلَّغ / توقيع الطالب',
      tutanak_sig_line: 'التوقيع / التاريخ',
      tutanak_print_pdf: 'طباعة / حفظ PDF',
      tutanak_copy_text: 'نسخ النص',
      tutanak_export_excel: 'تصدير المحضر (.xlsx)',
      tutanak_copied: 'تم نسخ نص محضر الإنذار إلى الحافظة!',
      tutanak_bulk_print_btn: 'طباعة محاضر الطلاب الخطرين',
      tutanak_bulk_none: 'لا يوجد طلاب بلغوا حد التنبيه بالغياب حالياً.',
      tutanak_popup_blocked: 'تم حظر نافذة الطباعة من قبل المتصفح. يرجى السماح بالنوافذ المنبثقة والمحاولة مجدداً.',
      tutanak_no_records_student: 'لا توجد جلسات حضور مسجلة لهذا الطالب حتى الآن.',
      filter_date_from: 'من تاريخ',
      filter_date_to: 'إلى تاريخ',
      quick_today: 'اليوم',
      quick_week: 'آخر 7 أيام',
      quick_month: 'هذا الشهر',
      quick_all: 'الكل',
      reports_export_all: 'تصدير التقرير (.xlsx)',
      reports_summary_badge: '{count} جلسة • متوسط الحضور {rate}%',
      reports_empty: 'لا توجد جلسات حضور مطابقة لخيارات التصفية.',
      report_delete_confirm: 'هل أنت متأكد من حذف سجل حضور مادة "{course}" نهائياً؟',
      report_deleted: 'تم حذف سجل الحضور.',
      excel_exported: 'تم تنزيل تقرير Excel بنجاح.',

      // Attendance Detail Modal
      detail_modal_title: 'تفاصيل جلسة الحضور',
      detail_tab_all: 'الكل ({count})',
      detail_tab_present: 'الحاضرون ({count})',
      detail_tab_absent: 'الغائبون ({count})',
      detail_tab_excused: 'المعذورون ({count})',
      detail_empty_tab: 'لا يوجد طلاب في هذه الفئة.',
      detail_export_btn: 'تصدير الجلسة (.xlsx)',
      detail_admin_edit_hint: 'وضع تعديل المدير: اضغط على حالة أي طالب لتعديلها (مثلاً: غائب ← معذور).',
      detail_save_changes: 'حفظ التعديلات',
      detail_changes_saved: 'تم تحديث سجل الحضور بنجاح.',

      // System Updates
      system_update_available: 'يتوفر تحديث جديد للنظام!',
      system_update_now: 'تحديث الآن',
      system_update_btn: 'تحديث النظام',
      system_checking_update: 'جارٍ التحقق من التحديثات...',
      system_up_to_date: 'النظام يعمل بأحدث إصدار (v{version}).',
      system_reloading: 'تم مسح الذاكرة المؤقتة، جارٍ تحميل أحدث إصدار...',

      // Lecturer Panel
      lecturer_tab_take: 'تسجيل الحضور',
      lecturer_tab_history: 'سجلاتي السابقة',
      lecturer_tab_announcements: 'الإعلانات',
      session_notes_label: 'موضوع الدرس / ملاحظة (اختياري)',
      session_notes_placeholder: 'مثال: الأسبوع 5 - تطبيق عملي',
      session_note_prefix: 'ملاحظة',
      lecturer_select_title: 'المواد والشعب المسندة إليك',
      lecturer_select_subtitle: 'اضغط على بطاقة المادة لبدء أخذ الحضور السريع.',
      lecturer_no_assignments_title: 'لا توجد مواد مسندة بعد',
      lecturer_no_assignments_body: 'لم يتم إسناد أي قسم أو شعبة لحسابك بعد. يرجى التواصل مع مدير النظام.',
      lecturer_start_btn: 'بدء الحضور',
      lecturer_hint_banner: 'وضع السرعة: جميع الطلاب محددون افتراضياً كـ "حاضر". اضغط على صف الطالب لتغييره إلى "غائب" أو "معذور".',
      lecturer_search_student: 'بحث سريع باسم الطالب أو رقمه الجامعي...',
      lecturer_reset_all: 'تحديد الكل حاضر',
      lecturer_submit_btn: 'إرسال الحضور',
      lecturer_no_students: 'لا يوجد طلاب مسجلون في هذه الشعبة.',
      lecturer_confirm_title: 'تأكيد إرسال الحضور',
      lecturer_confirm_msg: 'سيتم حفظ جلسة الحضور بالملخص التالي. هل تريد المتابعة؟',
      lecturer_absent_list_label: 'الطلاب المحددون كغائبين أو معذورين',
      lecturer_all_present_note: 'تم تسجيل جميع الطلاب كحاضرين.',
      lecturer_submit_success: 'تم إرسال الحضور بنجاح وظهر مباشرة في لوحة المدير!',
      lecturer_history_title: 'جلسات الحضور التي أرسلتها',
      lecturer_history_empty: 'لم تقم بإرسال أي جلسة حضور بعد.',
      lecturer_change_class: 'موادي',

      // Generic / Errors
      err_generic: 'حدث خطأ: {msg}',
      err_network: 'تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت وإعدادات Supabase.',
      err_required: 'يرجى تعبئة جميع الحقول المطلوبة.'
    }
  };

  let currentLang = 'tr';

  function detectInitialLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && TRANSLATIONS[saved]) return saved;
    const def = (window.APP_CONFIG && window.APP_CONFIG.DEFAULT_LANG) || 'tr';
    return TRANSLATIONS[def] ? def : 'tr';
  }

  function tLang(lang, key, params) {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.tr;
    let text = dict[key] !== undefined ? dict[key] : (TRANSLATIONS.tr[key] || key);
    if (params && typeof params === 'object') {
      Object.keys(params).forEach((k) => {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]));
      });
    }
    return text;
  }

  function t(key, params) {
    return tLang(currentLang, key, params);
  }

  function applyBootstrapDirection(isRtl) {
    const link = document.getElementById('bootstrap-css');
    if (!link) return;
    const targetHref = isRtl ? BOOTSTRAP_RTL : BOOTSTRAP_LTR;
    if (link.getAttribute('href') !== targetHref) {
      link.setAttribute('href', targetHref);
    }
  }

  function applyTranslations(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });
  }

  function syncLangSwitchers() {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const lang = btn.getAttribute('data-lang-btn');
      const active = lang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setLang(lang, emitEvent = true) {
    if (!TRANSLATIONS[lang]) lang = 'tr';
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);

    const isRtl = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl-mode', isRtl);

    applyBootstrapDirection(isRtl);
    document.title = t('app_title');
    applyTranslations(document);
    syncLangSwitchers();

    if (emitEvent) {
      window.dispatchEvent(new CustomEvent('app:languagechange', { detail: { lang, isRtl } }));
    }
  }

  function getLocale(lang) {
    return LOCALES[lang || currentLang] || 'tr-TR';
  }

  function formatDateTime(isoString, lang) {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat(getLocale(lang), {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch {
      return isoString;
    }
  }

  function formatDate(isoString, lang) {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat(getLocale(lang), {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      }).format(date);
    } catch {
      return isoString;
    }
  }

  function formatGrade(code, customName, lang) {
    const strCode = String(code ?? '');
    if (customName && customName !== `${strCode}. Sınıf`) {
      return customName;
    }
    if (/^\d+$/.test(strCode)) {
      return tLang(lang || currentLang, 'grade_label', { n: strCode });
    }
    return customName || strCode;
  }

  function formatSection(s, lang) {
    return tLang(lang || currentLang, 'section_label', { s });
  }

  function statusLabel(status, lang) {
    const l = lang || currentLang;
    if (status === 'absent') return tLang(l, 'status_absent');
    if (status === 'excused') return tLang(l, 'status_excused');
    return tLang(l, 'status_present');
  }

  currentLang = detectInitialLang();
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  applyBootstrapDirection(currentLang === 'ar');

  window.I18N = {
    getLang: () => currentLang,
    getLocale,
    isRtl: () => currentLang === 'ar',
    setLang,
    t,
    tLang,
    applyTranslations,
    formatDateTime,
    formatDate,
    formatGrade,
    formatSection,
    statusLabel
  };
})();
