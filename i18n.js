/**
 * Çoklu Dil (TR / EN / AR) ve Tam RTL Yönetim Modülü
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

      // Auth
      auth_signin_tab: 'Giriş Yap',
      auth_signup_tab: 'Öğretim Görevlisi Kaydı',
      auth_email: 'E-posta Adresi',
      auth_email_placeholder: 'ad.soyad@universite.edu.tr',
      auth_password: 'Şifre',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'Ad Soyad',
      auth_full_name_placeholder: 'Dr. Öğr. Üyesi Ayşe Yılmaz',
      auth_signin_btn: 'Güvenli Giriş Yap',
      auth_signup_btn: 'Hesap Oluştur',
      auth_signup_note: 'Yeni kayıtlar otomatik olarak Öğretim Görevlisi rolüyle oluşturulur. Ders atamanız yönetici tarafından yapılacaktır.',
      auth_signup_success_confirm: 'Kayıt başarılı! Lütfen e-posta adresinize gönderilen doğrulama bağlantısına tıklayıp giriş yapın.',
      auth_signup_success_login: 'Kayıt başarılı! Hesabınıza yönlendiriliyorsunuz...',
      auth_err_invalid: 'E-posta veya şifre hatalı.',
      auth_err_unconfirmed: 'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin.',
      auth_err_password_len: 'Şifre en az 6 karakter olmalıdır.',
      auth_err_profile_missing: 'Kullanıcı profili bulunamadı. Lütfen schema.sql dosyasının çalıştırıldığından emin olun.',
      auth_welcome: 'Hoş geldiniz, {name}!',
      auth_logged_out: 'Oturumunuz güvenli şekilde kapatıldı.',

      // Admin Navigation
      nav_dashboard: 'Özet',
      nav_students: 'Öğrenciler',
      nav_assignments: 'Bölüm & Atamalar',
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
      select_grade: 'Sınıf Seçin',
      all_grades: 'Tüm Sınıflar',
      grade_label: '{n}. Sınıf',
      section: 'Şube',
      select_section: 'Şube Seçin',
      all_sections: 'Tüm Şubeler',
      section_label: '{s} Şubesi',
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
      import_help_text: 'Sütun başlıkları StudentNo, FullName, Department, Grade (1-4) ve Section (A, B, C) olmalıdır. Mevcut öğrenci numaraları otomatik güncellenir (upsert).',
      import_file_label: 'Excel Dosyası Seçin (.xlsx, .xls, .csv)',
      import_auto_create_dept: 'Listede sistemde olmayan bölüm varsa otomatik oluştur',
      import_preview_valid: 'Geçerli satır: {count}',
      import_preview_invalid: 'Hatalı satır: {count}',
      import_confirm_btn: '{count} Öğrenciyi Aktar',
      import_no_rows: 'Dosyada içe aktarılacak geçerli satır bulunamadı.',
      import_success: '{count} öğrenci başarıyla veritabanına aktarıldı.',
      import_err_row_missing: 'Satır {row}: Zorunlu alan eksik.',
      import_err_grade: 'Satır {row}: Sınıf 1 ile 4 arasında olmalıdır ({val}).',
      import_err_section: 'Satır {row}: Şube A, B veya C olmalıdır ({val}).',
      import_err_dept_unknown: 'Satır {row}: "{val}" bölümü sistemde bulunamadı.',
      template_downloaded: 'Örnek Excel şablonu indirildi.',

      // Admin Departments & Assignments
      dept_mgmt_title: 'Bölüm Yönetimi',
      dept_name_placeholder: 'Yeni bölüm adı (Örn: Fizik)',
      dept_add_btn: 'Bölüm Ekle',
      dept_added: 'Bölüm eklendi.',
      dept_deleted: 'Bölüm silindi.',
      dept_delete_confirm: '"{name}" bölümünü silmek istediğinize emin misiniz?',
      dept_err_duplicate: 'Bu isimde bir bölüm zaten mevcut.',
      dept_err_in_use: 'Bu bölüme kayıtlı öğrenciler veya yoklamalar bulunduğu için silinemez.',

      assign_mgmt_title: 'Öğretim Görevlisi Ders / Şube Atama',
      assign_btn: 'Atama Yap',
      assign_list_title: 'Aktif Ders Atamaları',
      assign_added: 'Ders ve şube ataması kaydedildi.',
      assign_deleted: 'Atama kaldırıldı.',
      assign_delete_confirm: '{lecturer} için "{course}" ({dept} {grade}-{section}) atamasını kaldırmak istiyor musunuz?',
      assign_err_duplicate: 'Bu öğretim görevlisine aynı ders ve şube zaten atanmış.',
      assign_empty: 'Henüz ders/şube ataması yapılmamış.',

      users_mgmt_title: 'Kayıtlı Kullanıcılar ve Roller',
      users_mgmt_hint: 'Yeni öğretim görevlileri giriş ekranındaki "Öğretim Görevlisi Kaydı" sekmesinden veya Supabase Auth panelinden eklenebilir.',
      user_edit_modal_title: 'Kullanıcı Profilini Düzenle',
      user_role: 'Rol',
      user_updated: 'Kullanıcı bilgileri güncellendi.',
      user_self_demote_err: 'Kendi yönetici yetkinizi kaldıramazsınız.',

      // Admin Reports
      reports_title: 'Yoklama Raporları',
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

      // Lecturer Panel
      lecturer_tab_take: 'Yoklama Al',
      lecturer_tab_history: 'Geçmiş Yoklamalarım',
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

      // Auth
      auth_signin_tab: 'Sign In',
      auth_signup_tab: 'Lecturer Sign Up',
      auth_email: 'Email Address',
      auth_email_placeholder: 'name@university.edu',
      auth_password: 'Password',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'Full Name',
      auth_full_name_placeholder: 'Dr. Jane Smith',
      auth_signin_btn: 'Sign In Securely',
      auth_signup_btn: 'Create Account',
      auth_signup_note: 'New accounts are automatically created with the Lecturer role. Course assignments are managed by the Admin.',
      auth_signup_success_confirm: 'Account created! Please click the verification link sent to your email before signing in.',
      auth_signup_success_login: 'Account created! Redirecting to your dashboard...',
      auth_err_invalid: 'Invalid email or password.',
      auth_err_unconfirmed: 'Your email address is not confirmed yet. Please check your inbox.',
      auth_err_password_len: 'Password must be at least 6 characters long.',
      auth_err_profile_missing: 'User profile not found. Please ensure schema.sql has been executed.',
      auth_welcome: 'Welcome, {name}!',
      auth_logged_out: 'You have been signed out securely.',

      // Admin Navigation
      nav_dashboard: 'Dashboard',
      nav_students: 'Students',
      nav_assignments: 'Departments & Assignments',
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
      select_grade: 'Select Grade',
      all_grades: 'All Grades',
      grade_label: 'Grade {n}',
      section: 'Section',
      select_section: 'Select Section',
      all_sections: 'All Sections',
      section_label: 'Section {s}',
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
      import_help_text: 'Required columns: StudentNo, FullName, Department, Grade (1-4), and Section (A, B, C). Existing student numbers are updated automatically (upsert).',
      import_file_label: 'Choose Excel File (.xlsx, .xls, .csv)',
      import_auto_create_dept: 'Automatically create departments not yet in the system',
      import_preview_valid: 'Valid rows: {count}',
      import_preview_invalid: 'Invalid rows: {count}',
      import_confirm_btn: 'Import {count} Students',
      import_no_rows: 'No valid rows found in the selected file.',
      import_success: '{count} students imported successfully.',
      import_err_row_missing: 'Row {row}: Missing required field.',
      import_err_grade: 'Row {row}: Grade must be between 1 and 4 ({val}).',
      import_err_section: 'Row {row}: Section must be A, B, or C ({val}).',
      import_err_dept_unknown: 'Row {row}: Department "{val}" does not exist.',
      template_downloaded: 'Sample Excel template downloaded.',

      // Admin Departments & Assignments
      dept_mgmt_title: 'Department Management',
      dept_name_placeholder: 'New department name (e.g., Physics)',
      dept_add_btn: 'Add Department',
      dept_added: 'Department added.',
      dept_deleted: 'Department deleted.',
      dept_delete_confirm: 'Are you sure you want to delete the "{name}" department?',
      dept_err_duplicate: 'A department with this name already exists.',
      dept_err_in_use: 'Cannot delete this department because students or attendance records reference it.',

      assign_mgmt_title: 'Assign Courses & Sections to Lecturers',
      assign_btn: 'Assign',
      assign_list_title: 'Active Course Assignments',
      assign_added: 'Course assignment created.',
      assign_deleted: 'Assignment removed.',
      assign_delete_confirm: 'Remove "{course}" ({dept} Grade {grade}-{section}) from {lecturer}?',
      assign_err_duplicate: 'This exact course and section is already assigned to the lecturer.',
      assign_empty: 'No course assignments created yet.',

      users_mgmt_title: 'Registered Users & Roles',
      users_mgmt_hint: 'New lecturers can register via the "Lecturer Sign Up" tab on the login page or be added from the Supabase Auth Dashboard.',
      user_edit_modal_title: 'Edit User Profile',
      user_role: 'Role',
      user_updated: 'User profile updated.',
      user_self_demote_err: 'You cannot remove your own admin privileges.',

      // Admin Reports
      reports_title: 'Attendance Reports',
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

      // Lecturer Panel
      lecturer_tab_take: 'Take Attendance',
      lecturer_tab_history: 'My History',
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

      // Auth
      auth_signin_tab: 'تسجيل الدخول',
      auth_signup_tab: 'تسجيل عضو هيئة تدريس',
      auth_email: 'البريد الإلكتروني',
      auth_email_placeholder: 'name@university.edu',
      auth_password: 'كلمة المرور',
      auth_password_placeholder: '••••••••',
      auth_full_name: 'الاسم الكامل',
      auth_full_name_placeholder: 'د. أحمد محمد العلي',
      auth_signin_btn: 'تسجيل الدخول الآمن',
      auth_signup_btn: 'إنشاء حساب',
      auth_signup_note: 'تُنشأ الحسابات الجديدة تلقائياً بصلاحية عضو هيئة تدريس، ويقوم مدير النظام بإسناد المواد والشعب لاحقاً.',
      auth_signup_success_confirm: 'تم إنشاء الحساب بنجاح! يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل ثم تسجيل الدخول.',
      auth_signup_success_login: 'تم إنشاء الحساب بنجاح! جارٍ تحويلك إلى لوحة التحكم...',
      auth_err_invalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      auth_err_unconfirmed: 'لم يتم تأكيد بريدك الإلكتروني بعد. يرجى مراجعة صندوق الوارد.',
      auth_err_password_len: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      auth_err_profile_missing: 'لم يتم العثور على ملف المستخدم. يرجى التأكد من تنفيذ ملف schema.sql.',
      auth_welcome: 'مرحباً بك، {name}!',
      auth_logged_out: 'تم تسجيل خروجك بنجاح.',

      // Admin Navigation
      nav_dashboard: 'لوحة المعلومات',
      nav_students: 'الطلاب',
      nav_assignments: 'الأقسام والتعيينات',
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
      select_grade: 'اختر السنة',
      all_grades: 'جميع السنوات',
      grade_label: 'السنة {n}',
      section: 'الشعبة',
      select_section: 'اختر الشعبة',
      all_sections: 'جميع الشعب',
      section_label: 'الشعبة {s}',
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
      import_help_text: 'يجب أن يحتوي الملف على الأعمدة: StudentNo, FullName, Department, Grade (1-4), Section (A, B, C). يتم تحديث الأرقام الجامعية الموجودة تلقائياً (upsert).',
      import_file_label: 'اختر ملف Excel (.xlsx, .xls, .csv)',
      import_auto_create_dept: 'إنشاء الأقسام غير الموجودة في النظام تلقائياً',
      import_preview_valid: 'صفوف صالحة: {count}',
      import_preview_invalid: 'صفوف بها أخطاء: {count}',
      import_confirm_btn: 'استيراد {count} طالب',
      import_no_rows: 'لم يتم العثور على صفوف صالحة للاستيراد.',
      import_success: 'تم استيراد {count} طالب إلى قاعدة البيانات بنجاح.',
      import_err_row_missing: 'الصف {row}: يوجد حقل مطلوب فارغ.',
      import_err_grade: 'الصف {row}: يجب أن تكون السنة بين 1 و 4 ({val}).',
      import_err_section: 'الصف {row}: يجب أن تكون الشعبة A أو B أو C ({val}).',
      import_err_dept_unknown: 'الصف {row}: القسم "{val}" غير مسجل في النظام.',
      template_downloaded: 'تم تنزيل نموذج Excel بنجاح.',

      // Admin Departments & Assignments
      dept_mgmt_title: 'إدارة الأقسام',
      dept_name_placeholder: 'اسم القسم الجديد (مثال: الفيزياء)',
      dept_add_btn: 'إضافة قسم',
      dept_added: 'تمت إضافة القسم بنجاح.',
      dept_deleted: 'تم حذف القسم.',
      dept_delete_confirm: 'هل أنت متأكد من حذف قسم "{name}"؟',
      dept_err_duplicate: 'يوجد قسم مسجل بهذا الاسم بالفعل.',
      dept_err_in_use: 'لا يمكن حذف هذا القسم لارتباطه بطلاب أو سجلات حضور.',

      assign_mgmt_title: 'تعيين المواد والشعب لأعضاء هيئة التدريس',
      assign_btn: 'إسناد المادة',
      assign_list_title: 'التعيينات النشطة',
      assign_added: 'تم حفظ التعيين بنجاح.',
      assign_deleted: 'تم إلغاء التعيين.',
      assign_delete_confirm: 'هل تريد إلغاء تعيين مادة "{course}" ({dept} {grade}-{section}) من {lecturer}؟',
      assign_err_duplicate: 'هذه المادة والشعبة مسندة بالفعل لنفس المحاضر.',
      assign_empty: 'لا توجد تعيينات مضافة حتى الآن.',

      users_mgmt_title: 'المستخدمون المسجلون والصلاحيات',
      users_mgmt_hint: 'يمكن لأعضاء هيئة التدريس الجدد التسجيل من شاشة الدخول أو إضافتهم من لوحة Supabase Auth.',
      user_edit_modal_title: 'تعديل ملف المستخدم',
      user_role: 'الصلاحية',
      user_updated: 'تم تحديث بيانات المستخدم بنجاح.',
      user_self_demote_err: 'لا يمكنك إزالة صلاحية المدير من حسابك الحالي.',

      // Admin Reports
      reports_title: 'تقارير الحضور والغياب',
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

      // Lecturer Panel
      lecturer_tab_take: 'تسجيل الحضور',
      lecturer_tab_history: 'سجلاتي السابقة',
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

  function t(key, params) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.tr;
    let text = dict[key] !== undefined ? dict[key] : (TRANSLATIONS.tr[key] || key);
    if (params && typeof params === 'object') {
      Object.keys(params).forEach((k) => {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]));
      });
    }
    return text;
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

  function getLocale() {
    return LOCALES[currentLang] || 'tr-TR';
  }

  function formatDateTime(isoString) {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat(getLocale(), {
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

  function formatDate(isoString) {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat(getLocale(), {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      }).format(date);
    } catch {
      return isoString;
    }
  }

  function formatGrade(n) {
    return t('grade_label', { n });
  }

  function formatSection(s) {
    return t('section_label', { s });
  }

  function statusLabel(status) {
    if (status === 'absent') return t('status_absent');
    if (status === 'excused') return t('status_excused');
    return t('status_present');
  }

  // İlk dili hemen uygula (DOM hazır olduğunda metinler de güncellenir)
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
    applyTranslations,
    formatDateTime,
    formatDate,
    formatGrade,
    formatSection,
    statusLabel
  };
})();
