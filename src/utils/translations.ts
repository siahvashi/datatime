export type Language = 'en' | 'fr' | 'nl' | 'fa' | 'ar' | 'es';

export interface TranslationDict {
  appName: string;
  localDataWarning: string;
  login: string;
  register: string;
  username: string;
  password: string;
  loginBtn: string;
  registerBtn: string;
  createProfile: string;
  logout: string;
  deleteProfile: string;
  deleteProfileConfirm: string;
  profileDeletedMsg: string;
  profileCreatedMsg: string;
  welcomeBackMsg: string;
  passwordError: string;
  userExistsError: string;
  fillAllFieldsError: string;

  // Navigation
  dashboard: string;
  inventory: string;
  quickAdd: string;
  categories: string;
  locations: string;
  reports: string;
  settings: string;
  help: string;
  backupImportExport: string;

  // Stats
  totalProducts: string;
  safeProducts: string;
  soonExpiring: string;
  expired: string;
  consumedArchived: string;
  todayPriority: string;
  noPriorityItems: string;

  // Filter & Search
  searchPlaceholder: string;
  filterStatus: string;
  all: string;
  safe: string;
  expiringSoon: string;
  expiredStatus: string;
  consumed: string;
  archived: string;
  sortBy: string;
  expiryNearest: string;
  expiryFurthest: string;
  newest: string;
  oldest: string;
  nameAZ: string;
  nameZA: string;
  quantityHigh: string;
  quantityLow: string;

  // Product fields & buttons
  productName: string;
  expiryDate: string;
  quantity: string;
  category: string;
  location: string;
  notes: string;
  photo: string;
  takePhoto: string;
  retakePhoto: string;
  saveNext: string;
  saveClose: string;
  saveChanges: string;
  cancel: string;
  delete: string;
  duplicate: string;
  markConsumed: string;
  markArchived: string;
  markActive: string;
  details: string;
  daysRemaining: string;
  expiredLabel: string;
  expiresTodayLabel: string;
  expiresInDaysLabel: string;

  // Date short buttons
  todayBtn: string;
  plus7Days: string;
  plus10Days: string;
  plus15Days: string;
  plus1Month: string;
  plus3Months: string;
  plus6Months: string;
  plus1Year: string;

  // Custom Categories & Locations
  customCategories: string;
  customLocations: string;
  addCategory: string;
  addLocation: string;
  categoryName: string;
  locationName: string;
  addBtn: string;

  // Settings
  notificationsTitle: string;
  notify15: string;
  notify10: string;
  notify5: string;
  notify1: string;
  notifyToday: string;
  backupReminder: string;
  theme: string;
  light: string;
  dark: string;
  language: string;

  // Data section
  exportJSON: string;
  importJSON: string;
  exportCSV: string;
  printReport: string;
  backupWarningText: string;
  importSuccess: string;
  importError: string;

  // Help
  helpTitle: string;
  helpWelcome: string;
  helpStep1: string;
  helpStep2: string;
  helpStep3: string;
  helpStep4: string;
  helpIndexedDB: string;

  // Status Badge Colors
  statusGreen: string;
  statusOrange: string;
  statusRed: string;
  statusGray: string;

  // Reports
  reportsTitle: string;
  expiringIn7: string;
  expiringIn15: string;
  distributionCategory: string;
  distributionLocation: string;
  noData: string;
}

export const translations: Record<Language, TranslationDict> = {
  en: {
    appName: "ShelfGuard Pro",
    localDataWarning: "All data is securely stored locally on this device. Clearing your browser data can erase your inventory. Use the Backup section regularly!",
    login: "Login",
    register: "Create Profile",
    username: "Username",
    password: "Password",
    loginBtn: "Sign In",
    registerBtn: "Create & Login",
    createProfile: "Create New Local Profile",
    logout: "Logout",
    deleteProfile: "Delete Profile",
    deleteProfileConfirm: "Are you absolutely sure you want to delete this profile? All locally stored inventory for this user will be deleted permanently!",
    profileDeletedMsg: "Profile deleted successfully.",
    profileCreatedMsg: "Profile created and logged in!",
    welcomeBackMsg: "Welcome back!",
    passwordError: "Incorrect password.",
    userExistsError: "Username already exists locally.",
    fillAllFieldsError: "Please fill in all required fields.",

    dashboard: "Dashboard",
    inventory: "Inventory",
    quickAdd: "Quick Add",
    categories: "Categories",
    locations: "Locations",
    reports: "Reports",
    settings: "Settings",
    help: "Help Guide",
    backupImportExport: "Data Backup",

    totalProducts: "Total Items",
    safeProducts: "Safe Items",
    soonExpiring: "Expiring Soon",
    expired: "Expired Items",
    consumedArchived: "Consumed / Archived",
    todayPriority: "Today's Priority List",
    noPriorityItems: "No items expiring today or expired. Good job!",

    searchPlaceholder: "Search by product name...",
    filterStatus: "Status",
    all: "All Statuses",
    safe: "Safe (>15 Days)",
    expiringSoon: "Expiring Soon (1-15 Days)",
    expiredStatus: "Expired / Today",
    consumed: "Consumed",
    archived: "Archived",
    sortBy: "Sort By",
    expiryNearest: "Expiry: Nearest First",
    expiryFurthest: "Expiry: Furthest First",
    newest: "Newest Added",
    oldest: "Oldest Added",
    nameAZ: "Name: A - Z",
    nameZA: "Name: Z - A",
    quantityHigh: "Quantity: High to Low",
    quantityLow: "Quantity: Low to High",

    productName: "Product Name",
    expiryDate: "Expiry Date",
    quantity: "Quantity",
    category: "Category",
    location: "Location",
    notes: "Notes",
    photo: "Product Image",
    takePhoto: "Open Camera",
    retakePhoto: "Retake Image",
    saveNext: "Save & Next (Camera)",
    saveClose: "Save & Close",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    delete: "Delete Item",
    duplicate: "Duplicate",
    markConsumed: "Mark as Consumed",
    markArchived: "Archive Item",
    markActive: "Restore to Active",
    details: "Product Details",
    daysRemaining: "days remaining",
    expiredLabel: "Expired",
    expiresTodayLabel: "Expires today!",
    expiresInDaysLabel: "Expires in {days} days",

    todayBtn: "Today",
    plus7Days: "+7 Days",
    plus10Days: "+10 Days",
    plus15Days: "+15 Days",
    plus1Month: "+1 Month",
    plus3Months: "+3 Months",
    plus6Months: "+6 Months",
    plus1Year: "+1 Year",

    customCategories: "Custom Categories",
    customLocations: "Custom Locations",
    addCategory: "Add Custom Category",
    addLocation: "Add Custom Location",
    categoryName: "Category Name",
    locationName: "Location Name",
    addBtn: "Add",

    notificationsTitle: "Local Browser Alerts (Notifications)",
    notify15: "Notify 15 days before expiry",
    notify10: "Notify 10 days before expiry",
    notify5: "Notify 5 days before expiry",
    notify1: "Notify 1 day before expiry",
    notifyToday: "Notify on expiry day",
    backupReminder: "Backup Reminder Interval",
    theme: "Visual Mode",
    light: "Light",
    dark: "Dark",
    language: "App Language",

    exportJSON: "Export Data (JSON)",
    importJSON: "Import Data (JSON)",
    exportCSV: "Export Inventory (CSV)",
    printReport: "Print Summary Report",
    backupWarningText: "Since ShelfGuard Pro runs completely offline, your data is stored locally. If you switch devices or clear browser caches, your data will be reset. Please export your backup regularly to keep it safe!",
    importSuccess: "Database imported successfully!",
    importError: "Invalid JSON backup file structure.",

    helpTitle: "ShelfGuard Pro Guide",
    helpWelcome: "Welcome! ShelfGuard Pro is built for rapid expiry tracking directly in shops and warehouses. It works entirely offline with zero data leaving your device.",
    helpStep1: "1. Quick Add Workflow: Ideal for speed. Use the Quick Add tab, capture the item image using your camera, set the expiry with rapid-access buttons (+15 days, +3 months, etc.), and hit 'Save & Next' to instantly return to the camera for the next item.",
    helpStep2: "2. Color Coding: Items are automatically flagged green (>15 days), orange (1-15 days), red (expired or expires today), or grey (consumed/archived). This allows you to immediately spot high-priority items.",
    helpStep3: "3. Local Databases: You can create multiple local profiles. Each profile operates its own isolated local inventory database.",
    helpStep4: "4. Multi-language and RTL: The app fully supports English, French, Dutch, Persian, Arabic, and Spanish, including fully aligned Right-to-Left formatting.",
    helpIndexedDB: "This application is powered by IndexedDB, a direct high-capacity client-side database built into your browser. Your data is 100% private and offline.",

    statusGreen: "Safe",
    statusOrange: "Expiring Soon",
    statusRed: "Expired / Expires Today",
    statusGray: "Archived / Consumed",

    reportsTitle: "Inventory Reports & Analytics",
    expiringIn7: "Expiring in 7 Days",
    expiringIn15: "Expiring in 15 Days",
    distributionCategory: "Items by Category",
    distributionLocation: "Items by Location",
    noData: "No data available."
  },
  fr: {
    appName: "ShelfGuard Pro",
    localDataWarning: "Toutes les données sont stockées localement sur cet appareil. Effacer les données du navigateur peut effacer votre inventaire. Sauvegardez régulièrement !",
    login: "Connexion",
    register: "Créer un profil",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    loginBtn: "Se connecter",
    registerBtn: "Créer et connecter",
    createProfile: "Créer un nouveau profil local",
    logout: "Se déconnecter",
    deleteProfile: "Supprimer le profil",
    deleteProfileConfirm: "Voulez-vous vraiment supprimer ce profil ? Tout l'inventaire local de cet utilisateur sera définitivement supprimé !",
    profileDeletedMsg: "Profil supprimé avec succès.",
    profileCreatedMsg: "Profil créé et connecté !",
    welcomeBackMsg: "Bon retour !",
    passwordError: "Mot de passe incorrect.",
    userExistsError: "Ce nom d'utilisateur existe déjà localement.",
    fillAllFieldsError: "Veuillez remplir tous les champs obligatoires.",

    dashboard: "Tableau de bord",
    inventory: "Inventaire",
    quickAdd: "Ajout rapide",
    categories: "Catégories",
    locations: "Emplacements",
    reports: "Rapports",
    settings: "Paramètres",
    help: "Guide d'aide",
    backupImportExport: "Sauvegarde",

    totalProducts: "Total des articles",
    safeProducts: "Articles sûrs",
    soonExpiring: "Expire bientôt",
    expired: "Articles expirés",
    consumedArchived: "Consommé / Archivé",
    todayPriority: "Priorités d'aujourd'hui",
    noPriorityItems: "Aucun article n'expire aujourd'hui ni n'est expiré. Bon travail !",

    searchPlaceholder: "Rechercher un produit...",
    filterStatus: "Statut",
    all: "Tous les statuts",
    safe: "Sûr (>15 Jours)",
    expiringSoon: "Bientôt expiré (1-15 Jours)",
    expiredStatus: "Expiré / Aujourd'hui",
    consumed: "Consommé",
    archived: "Archivé",
    sortBy: "Trier par",
    expiryNearest: "Expiration : la plus proche",
    expiryFurthest: "Expiration : la plus lointaine",
    newest: "Ajouté récemment",
    oldest: "Ajouté anciennement",
    nameAZ: "Nom : A - Z",
    nameZA: "Nom : Z - A",
    quantityHigh: "Quantité : décroissante",
    quantityLow: "Quantité : croissante",

    productName: "Nom du produit",
    expiryDate: "Date d'expiration",
    quantity: "Quantité",
    category: "Catégorie",
    location: "Emplacement",
    notes: "Notes",
    photo: "Image du produit",
    takePhoto: "Ouvrir l'appareil photo",
    retakePhoto: "Reprendre l'image",
    saveNext: "Enregistrer & Suivant",
    saveClose: "Enregistrer & Fermer",
    saveChanges: "Enregistrer les modifications",
    cancel: "Annuler",
    delete: "Supprimer l'article",
    duplicate: "Dupliquer",
    markConsumed: "Marquer comme consommé",
    markArchived: "Archiver l'article",
    markActive: "Rétablir l'activité",
    details: "Détails du produit",
    daysRemaining: "jours restants",
    expiredLabel: "Expiré",
    expiresTodayLabel: "Expire aujourd'hui !",
    expiresInDaysLabel: "Expire dans {days} jours",

    todayBtn: "Aujourd'hui",
    plus7Days: "+7 Jours",
    plus10Days: "+10 Jours",
    plus15Days: "+15 Jours",
    plus1Month: "+1 Mois",
    plus3Months: "+3 Mois",
    plus6Months: "+6 Mois",
    plus1Year: "+1 An",

    customCategories: "Catégories personnalisées",
    customLocations: "Emplacements personnalisés",
    addCategory: "Ajouter une catégorie",
    addLocation: "Ajouter un emplacement",
    categoryName: "Nom de catégorie",
    locationName: "Nom d'emplacement",
    addBtn: "Ajouter",

    notificationsTitle: "Alertes locales (Notifications)",
    notify15: "Notifier 15 jours avant l'expiration",
    notify10: "Notifier 10 jours avant l'expiration",
    notify5: "Notifier 5 jours avant l'expiration",
    notify1: "Notifier 1 jour avant l'expiration",
    notifyToday: "Notifier le jour de l'expiration",
    backupReminder: "Rappel de sauvegarde",
    theme: "Mode visuel",
    light: "Clair",
    dark: "Sombre",
    language: "Langue de l'application",

    exportJSON: "Exporter en JSON",
    importJSON: "Importer depuis JSON",
    exportCSV: "Exporter en CSV",
    printReport: "Imprimer le rapport",
    backupWarningText: "Puisque l'application fonctionne hors ligne, vos données sont locales. En cas de réinitialisation du navigateur, elles seront perdues. Exportez vos sauvegardes régulièrement !",
    importSuccess: "Données importées avec succès !",
    importError: "Structure du fichier de sauvegarde JSON invalide.",

    helpTitle: "Guide ShelfGuard Pro",
    helpWelcome: "Bienvenue ! ShelfGuard Pro est conçu pour le suivi rapide des dates de péremption hors ligne. Aucune donnée ne quitte votre appareil.",
    helpStep1: "1. Ajout rapide : Prenez une photo, saisissez la date avec les boutons rapides et appuyez sur 'Enregistrer & Suivant' pour relancer l'appareil photo instantanément.",
    helpStep2: "2. Code couleur : Vert (>15 jours), orange (1-15 jours), rouge (expiré/aujourd'hui) ou gris (consommé/archivé).",
    helpStep3: "3. Profils locaux : Créez plusieurs comptes locaux avec des inventaires distincts.",
    helpStep4: "4. Multi-langue & RTL : Support complet de l'arabe, du persan, du français, de l'anglais, etc.",
    helpIndexedDB: "Fonctionne sur IndexedDB de votre navigateur. 100 % privé.",

    statusGreen: "Sûr",
    statusOrange: "Expire bientôt",
    statusRed: "Expiré / Aujourd'hui",
    statusGray: "Archivé / Consommé",

    reportsTitle: "Rapports et analyses d'inventaire",
    expiringIn7: "Expirant dans 7 jours",
    expiringIn15: "Expirant dans 15 jours",
    distributionCategory: "Articles par catégorie",
    distributionLocation: "Articles par emplacement",
    noData: "Aucune donnée disponible."
  },
  nl: {
    appName: "ShelfGuard Pro",
    localDataWarning: "Alle gegevens worden veilig lokaal opgeslagen. Het wissen van browsergegevens kan uw inventaris verwijderen. Maak regelmatig een back-up!",
    login: "Inloggen",
    register: "Profiel maken",
    username: "Gebruikersnaam",
    password: "Wachtwoord",
    loginBtn: "Inloggen",
    registerBtn: "Maken & Inloggen",
    createProfile: "Nieuw lokaal profiel maken",
    logout: "Uitloggen",
    deleteProfile: "Profiel verwijderen",
    deleteProfileConfirm: "Weet u absoluut zeker dat u dit profiel wilt verwijderen? Alle lokale gegevens voor deze gebruiker worden permanent verwijderd!",
    profileDeletedMsg: "Profiel succesvol verwijderd.",
    profileCreatedMsg: "Profiel gemaakt en ingelogd!",
    welcomeBackMsg: "Welkom terug!",
    passwordError: "Onjuist wachtwoord.",
    userExistsError: "Gebruikersnaam bestaat al lokaal.",
    fillAllFieldsError: "Vul alle verplichte velden in.",

    dashboard: "Dashboard",
    inventory: "Inventaris",
    quickAdd: "Snel toevoegen",
    categories: "Categorieën",
    locations: "Locaties",
    reports: "Rapporten",
    settings: "Instellingen",
    help: "Hulpgids",
    backupImportExport: "Back-up",

    totalProducts: "Totaal aantal items",
    safeProducts: "Veilige items",
    soonExpiring: "Binnenkort verlopen",
    expired: "Verlopen items",
    consumedArchived: "Geconsumeerd / Gearchiveerd",
    todayPriority: "Prioriteiten van vandaag",
    noPriorityItems: "Geen items die vandaag verlopen of verlopen zijn. Goed gedaan!",

    searchPlaceholder: "Zoeken op productnaam...",
    filterStatus: "Status",
    all: "Alle statussen",
    safe: "Veilig (>15 dagen)",
    expiringSoon: "Binnenkort verlopen (1-15 dagen)",
    expiredStatus: "Verlopen / Vandaag",
    consumed: "Geconsumeerd",
    archived: "Gearchiveerd",
    sortBy: "Sorteren op",
    expiryNearest: "Vervaldatum: dichtstbijzijnde",
    expiryFurthest: "Vervaldatum: verste",
    newest: "Nieuwste toegevoegd",
    oldest: "Oudste toegevoegd",
    nameAZ: "Naam: A - Z",
    nameZA: "Naam: Z - A",
    quantityHigh: "Aantal: hoog naar laag",
    quantityLow: "Aantal: laag naar hoog",

    productName: "Productnaam",
    expiryDate: "Vervaldatum",
    quantity: "Aantal",
    category: "Categorie",
    location: "Locatie",
    notes: "Notities",
    photo: "Productafbeelding",
    takePhoto: "Camera openen",
    retakePhoto: "Opnieuw nemen",
    saveNext: "Opslaan & Volgende",
    saveClose: "Opslaan & Sluiten",
    saveChanges: "Wijzigingen opslaan",
    cancel: "Annuleren",
    delete: "Verwijder item",
    duplicate: "Kopiëren",
    markConsumed: "Markeer als geconsumeerd",
    markArchived: "Archiveer item",
    markActive: "Herstel naar actief",
    details: "Productdetails",
    daysRemaining: "dagen resterend",
    expiredLabel: "Verlopen",
    expiresTodayLabel: "Verloopt vandaag!",
    expiresInDaysLabel: "Verloopt over {days} dagen",

    todayBtn: "Vandaag",
    plus7Days: "+7 Dagen",
    plus10Days: "+10 Dagen",
    plus15Days: "+15 Dagen",
    plus1Month: "+1 Maand",
    plus3Months: "+3 Maanden",
    plus6Months: "+6 Maanden",
    plus1Year: "+1 Jaar",

    customCategories: "Aangepaste categorieën",
    customLocations: "Aangepaste locaties",
    addCategory: "Categorie toevoegen",
    addLocation: "Locatie toevoegen",
    categoryName: "Categorienaam",
    locationName: "Locatienaam",
    addBtn: "Toevoegen",

    notificationsTitle: "Lokale meldingen (Browser)",
    notify15: "Meld 15 dagen voor verloop",
    notify10: "Meld 10 dagen voor verloop",
    notify5: "Meld 5 dagen voor verloop",
    notify1: "Meld 1 dag voor verloop",
    notifyToday: "Meld op de vervaldatum",
    backupReminder: "Back-up herinnering",
    theme: "Visuele modus",
    light: "Licht",
    dark: "Donker",
    language: "Apptaal",

    exportJSON: "Exporteren naar JSON",
    importJSON: "Importeren uit JSON",
    exportCSV: "Exporteren naar CSV",
    printReport: "Rapport afdrukken",
    backupWarningText: "Omdat de app lokaal draait, worden uw gegevens op dit apparaat opgeslagen. Exporteer uw back-up regelmatig om gegevensverlies te voorkomen!",
    importSuccess: "Gegevens succesvol geïmporteerd!",
    importError: "Ongeldige JSON back-up structuur.",

    helpTitle: "ShelfGuard Pro Handleiding",
    helpWelcome: "Welkom! ShelfGuard Pro is gebouwd voor offline tracking van vervaldata. Geen gegevens verlaten uw apparaat.",
    helpStep1: "1. Snel toevoegen: Neem een foto, stel de datum in via de sneltoetsen en klik op 'Opslaan & Volgende' voor een direct vervolg.",
    helpStep2: "2. Kleurcodering: Groen (>15 dgn), oranje (1-15 dgn), rood (verlopen/vandaag) of grijs.",
    helpStep3: "3. Lokale profielen: Maak afzonderlijke gebruikers aan met elk een eigen inventaris.",
    helpStep4: "4. Meertalig & RTL: Volledige ondersteuning voor Arabisch, Perzisch, Nederlands, etc.",
    helpIndexedDB: "Aangedreven door IndexedDB. 100% lokaal en privé.",

    statusGreen: "Veilig",
    statusOrange: "Binnenkort verlopen",
    statusRed: "Verlopen / Vandaag",
    statusGray: "Gearchiveerd / Geconsumeerd",

    reportsTitle: "Voorraadrapporten & Analyse",
    expiringIn7: "Verloopt binnen 7 dagen",
    expiringIn15: "Verloopt binnen 15 dagen",
    distributionCategory: "Items per categorie",
    distributionLocation: "Items per locatie",
    noData: "Geen gegevens beschikbaar."
  },
  fa: {
    appName: "شلف‌گارد پرو",
    localDataWarning: "تمامی اطلاعات به صورت کاملاً امن بر روی همین دستگاه ذخیره می‌شود. پاک کردن اطلاعات مرورگر می‌تواند موجودی شما را حذف کند. مرتباً از اطلاعات خود پشتیبان تهیه کنید!",
    login: "ورود",
    register: "ایجاد پروفایل",
    username: "نام کاربری",
    password: "رمز عبور",
    loginBtn: "ورود به سیستم",
    registerBtn: "ایجاد پروفایل و ورود",
    createProfile: "ایجاد پروفایل محلی جدید",
    logout: "خروج",
    deleteProfile: "حذف پروفایل",
    deleteProfileConfirm: "آیا از حذف این پروفایل کاملاً مطمئن هستید؟ تمام اطلاعات موجودی این کاربر برای همیشه و به صورت محلی پاک خواهد شد!",
    profileDeletedMsg: "پروفایل با موفقیت حذف شد.",
    profileCreatedMsg: "پروفایل ایجاد شد و وارد شدید!",
    welcomeBackMsg: "خوش آمدید!",
    passwordError: "رمز عبور نادرست است.",
    userExistsError: "این نام کاربری از قبل وجود دارد.",
    fillAllFieldsError: "لطفاً تمامی فیلدهای الزامی را پر کنید.",

    dashboard: "داشبورد",
    inventory: "موجودی کالا",
    quickAdd: "افزودن سریع",
    categories: "دسته‌بندی‌ها",
    locations: "مکان‌ها",
    reports: "گزارش‌ها",
    settings: "تنظیمات",
    help: "راهنما",
    backupImportExport: "پشتیبان‌گیری",

    totalProducts: "کل کالاها",
    safeProducts: "کالاهای امن",
    soonExpiring: "در آستانه انقضا",
    expired: "منقضی شده",
    consumedArchived: "مصرف شده / آرشیو",
    todayPriority: "اولویت‌های امروز",
    noPriorityItems: "هیچ کالایی امروز منقضی نمی‌شود یا منقضی نشده است. آفرین!",

    searchPlaceholder: "جستجو با نام کالا...",
    filterStatus: "وضعیت انقضا",
    all: "همه وضعیت‌ها",
    safe: "امن (بیش از ۱۵ روز)",
    expiringSoon: "در آستانه انقضا (۱ تا ۱۵ روز)",
    expiredStatus: "منقضی شده / امروز",
    consumed: "مصرف شده",
    archived: "بایگانی شده",
    sortBy: "مرتب‌سازی بر اساس",
    expiryNearest: "تاریخ انقضا: نزدیک‌ترین",
    expiryFurthest: "تاریخ انقضا: دورترین",
    newest: "جدیدترین‌ها",
    oldest: "قدیمی‌ترین‌ها",
    nameAZ: "نام: الف - ی",
    nameZA: "نام: ی - الف",
    quantityHigh: "تعداد: زیاد به کم",
    quantityLow: "تعداد: کم به زیاد",

    productName: "نام کالا",
    expiryDate: "تاریخ انقضا",
    quantity: "تعداد / مقدار",
    category: "دسته‌بندی",
    location: "محل نگهداری",
    notes: "توضیحات",
    photo: "تصویر کالا",
    takePhoto: "باز کردن دوربین",
    retakePhoto: "گرفتن مجدد عکس",
    saveNext: "ذخیره و بعدی (دوربین)",
    saveClose: "ذخیره و بستن",
    saveChanges: "ذخیره تغییرات",
    cancel: "انصراف",
    delete: "حذف کالا",
    duplicate: "تکثیر کالا",
    markConsumed: "علامت‌گذاری به عنوان مصرف شده",
    markArchived: "بایگانی کالا",
    markActive: "بازگرداندن به حالت فعال",
    details: "جزئیات کالا",
    daysRemaining: "روز باقی‌مانده",
    expiredLabel: "منقضی شده",
    expiresTodayLabel: "امروز منقضی می‌شود!",
    expiresInDaysLabel: "انقضا در {days} روز دیگر",

    todayBtn: "امروز",
    plus7Days: "+۷ روز",
    plus10Days: "+۱۰ روز",
    plus15Days: "+۱۵ روز",
    plus1Month: "+۱ ماه",
    plus3Months: "+۳ ماه",
    plus6Months: "+۶ ماه",
    plus1Year: "+۱ سال",

    customCategories: "دسته‌های سفارشی",
    customLocations: "مکان‌های سفارشی",
    addCategory: "افزودن دسته جدید",
    addLocation: "افزودن مکان جدید",
    categoryName: "نام دسته",
    locationName: "نام مکان",
    addBtn: "افزودن",

    notificationsTitle: "هشدارهای محلی مرورگر (اعلان‌ها)",
    notify15: "اعلان ۱۵ روز قبل از انقضا",
    notify10: "اعلان ۱۰ روز قبل از انقضا",
    notify5: "اعلان ۵ روز قبل از انقضا",
    notify1: "اعلان ۱ روز قبل از انقضا",
    notifyToday: "اعلان در روز انقضا",
    backupReminder: "یادآور پشتیبان‌گیری",
    theme: "حالت بصری",
    light: "روشن",
    dark: "تاریک",
    language: "زبان برنامه",

    exportJSON: "خروجی فایل پشتیبان (JSON)",
    importJSON: "وارد کردن فایل پشتیبان (JSON)",
    exportCSV: "خروجی اکسل (CSV)",
    printReport: "چاپ گزارش موجودی",
    backupWarningText: "از آنجا که برنامه کاملاً آفلاین کار می‌کند، داده‌ها در مرورگر شما ذخیره می‌شوند. در صورت پاک کردن کش یا تعویض دستگاه، اطلاعات شما از دست خواهد رفت. حتما به صورت منظم خروجی پشتیبان تهیه کنید!",
    importSuccess: "اطلاعات با موفقیت وارد شد!",
    importError: "فرمت فایل پشتیبان انتخابی نامعتبر است.",

    helpTitle: "راهنمای شلف‌گارد پرو",
    helpWelcome: "خوش آمدید! شلف‌گارد پرو برنامه‌ای کاملاً آفلاین و سریع برای مدیریت تاریخ انقضای محصولات در فروشگاه‌ها و انبارها است.",
    helpStep1: "۱. افزودن سریع: کافیست عکس بگیرید، تاریخ را با دکمه‌های فوری تنظیم کنید و دکمه «ذخیره و بعدی» را بزنید تا بدون وقفه به دوربین برگردید.",
    helpStep2: "۲. کد رنگی وضعیت: سبز (بیش از ۱۵ روز)، نارنجی (۱-۱۵ روز)، قرمز (منقضی شده/امروز) و خاکستری.",
    helpStep3: "۳. چند کاربره محلی: امکان تعریف چندین پروفایل مختلف برای تفکیک کامل انبارها.",
    helpStep4: "۴. چندزبانه و راست‌چین: برنامه به صورت کامل از چینش راست‌چین (RTL) برای زبان‌های فارسی و عربی پشتیبانی می‌کند.",
    helpIndexedDB: "طراحی شده با فناوری پیشرفته دیتابیس داخلی مرورگر (IndexedDB). ۱۰۰٪ خصوصی و امن.",

    statusGreen: "امن",
    statusOrange: "در آستانه انقضا",
    statusRed: "منقضی شده / انقضا امروز",
    statusGray: "آرشیو / مصرف شده",

    reportsTitle: "گزارش‌ها و آنالیزهای موجودی",
    expiringIn7: "انقضا در ۷ روز آینده",
    expiringIn15: "انقضا در ۱۵ روز آینده",
    distributionCategory: "تعداد کالا بر اساس دسته‌بندی",
    distributionLocation: "تعداد کالا بر اساس مکان نگهداری",
    noData: "اطلاعاتی جهت نمایش وجود ندارد."
  },
  ar: {
    appName: "شلف غارد برو",
    localDataWarning: "يتم تخزين جميع البيانات بأمان محليًا على هذا الجهاز. قد يؤدي مسح بيانات المتصفح إلى مسح مخزونك. يرجى نسخ بياناتك بشكل دوري!",
    login: "تسجيل الدخول",
    register: "إنشاء ملف شخصي",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    loginBtn: "تسجيل الدخول",
    registerBtn: "إنشاء وتسجيل الدخول",
    createProfile: "إنشاء ملف شخصي محلي جديد",
    logout: "تسجيل الخروج",
    deleteProfile: "حذف الملف الشخصي",
    deleteProfileConfirm: "هل أنت متأكد تمامًا من حذف هذا الملف الشخصي؟ سيتم حذف جميع المخزونات المخزنة محليًا لهذا المستخدم نهائيًا!",
    profileDeletedMsg: "تم حذف الملف الشخصي بنجاح.",
    profileCreatedMsg: "تم إنشاء الملف الشخصي وتسجيل الدخول بنجاح!",
    welcomeBackMsg: "مرحبًا بعودتك!",
    passwordError: "كلمة المرور غير صحيحة.",
    userExistsError: "اسم المستخدم موجود بالفعل محليًا.",
    fillAllFieldsError: "يرجى ملء جميع الحقول المطلوبة.",

    dashboard: "لوحة التحكم",
    inventory: "المخزون الكلي",
    quickAdd: "إضافة سريعة",
    categories: "الفئات",
    locations: "المواقع",
    reports: "التقارير",
    settings: "الإعدادات",
    help: "دليل المساعدة",
    backupImportExport: "نسخ احتياطي",

    totalProducts: "إجمالي العناصر",
    safeProducts: "العناصر الآمنة",
    soonExpiring: "قريب الانتهاء",
    expired: "العناصر المنتهية",
    consumedArchived: "مستهلك / مؤرشف",
    todayPriority: "قائمة أولويات اليوم",
    noPriorityItems: "لا توجد عناصر منتهية أو تنتهي اليوم. عمل رائع!",

    searchPlaceholder: "البحث باسم المنتج...",
    filterStatus: "الحالة",
    all: "جميع الحالات",
    safe: "آمن (أكثر من 15 يومًا)",
    expiringSoon: "تنتهي قريبًا (1-15 يومًا)",
    expiredStatus: "منتهي / اليوم",
    consumed: "مستهلك",
    archived: "مؤرشف",
    sortBy: "ترتيب حسب",
    expiryNearest: "تاريخ الانتهاء: الأقرب",
    expiryFurthest: "تاريخ الانتهاء: الأبعد",
    newest: "أحدث الإضافات",
    oldest: "أقدم الإضافات",
    nameAZ: "الاسم: أ - ي",
    nameZA: "الاسم: ي - أ",
    quantityHigh: "الكمية: من الأعلى للأقل",
    quantityLow: "الكمية: من الأقل للأعلى",

    productName: "اسم المنتج",
    expiryDate: "تاريخ الانتهاء",
    quantity: "الكمية",
    category: "الفئة",
    location: "الموقع",
    notes: "ملاحظات",
    photo: "صورة المنتج",
    takePhoto: "فتح الكاميرا",
    retakePhoto: "إعادة التقاط الصورة",
    saveNext: "حفظ والتالي (كاميرا)",
    saveClose: "حفظ وإغلاق",
    saveChanges: "حفظ التغييرات",
    cancel: "إلغاء",
    delete: "حذف العنصر",
    duplicate: "نسخ العنصر",
    markConsumed: "تحديد كمستهلك",
    markArchived: "أرشفة العنصر",
    markActive: "إسترجاع كنشط",
    details: "تفاصيل المنتج",
    daysRemaining: "يوم متبقي",
    expiredLabel: "منتهي الصلاحية",
    expiresTodayLabel: "ينتهي اليوم!",
    expiresInDaysLabel: "ينتهي خلال {days} أيام",

    todayBtn: "اليوم",
    plus7Days: "+7 أيام",
    plus10Days: "+10 أيام",
    plus15Days: "+15 يومًا",
    plus1Month: "+شهر",
    plus3Months: "+3 أشهر",
    plus6Months: "+6 أشهر",
    plus1Year: "+سنة واحدة",

    customCategories: "الفئات المخصصة",
    customLocations: "المواقع المخصصة",
    addCategory: "إضافة فئة مخصصة",
    addLocation: "إضافة موقع مخصص",
    categoryName: "اسم الفئة",
    locationName: "اسم الموقع",
    addBtn: "إضافة",

    notificationsTitle: "تنبيهات المتصفح المحلية (الإشعارات)",
    notify15: "إشعار قبل 15 يومًا من الانتهاء",
    notify10: "إشعار قبل 10 أيام من الانتهاء",
    notify5: "إشعار قبل 5 أيام من الانتهاء",
    notify1: "إشعار قبل يوم واحد من الانتهاء",
    notifyToday: "إشعار في يوم الانتهاء",
    backupReminder: "تذكير بالنسخ الاحتياطي",
    theme: "الوضع البصري",
    light: "مضيء",
    dark: "مظلم",
    language: "لغة التطبيق",

    exportJSON: "تصدير بصيغة (JSON)",
    importJSON: "استيراد من (JSON)",
    exportCSV: "تصدير المخزون (CSV)",
    printReport: "طباعة تقرير ملخص",
    backupWarningText: "بما أن التطبيق يعمل بدون إنترنت تمامًا، يتم تخزين بياناتك محليًا. في حال مسح ذاكرة التخزين للمتصفح، ستفقد بياناتك. يرجى حفظ نسخة احتياطية بشكل منتظم!",
    importSuccess: "تم استيراد البيانات بنجاح!",
    importError: "صيغة ملف النسخ الاحتياطي غير صالحة.",

    helpTitle: "دليل شلف غارد برو",
    helpWelcome: "مرحبًا بك! شلف غارد برو هو تطبيق مصمم لمتابعة تواريخ انتهاء الصلاحية للمنتجات مباشرة في المستودعات والمتاجر بشكل سريع ومحلي بالكامل.",
    helpStep1: "1. الإضافة السريعة: التقط الصورة بكاميرتك، ثم حدد تاريخ الانتهاء بواسطة أزرار الوصول السريع، واضغط 'حفظ والتالي' للعودة للكاميرا فورًا للمنتج التالي.",
    helpStep2: "2. ترميز الألوان: يتم تلوين المنتجات بالأخضر (>15 يومًا)، البرتقالي (1-15 يومًا)، الأحمر (منتهي/اليوم) أو الرمادي (مؤرشف/مستهلك).",
    helpStep3: "3. الحسابات المحلية: يمكنك إنشاء عدة ملفات شخصية مستقلة عن بعضها لعدة مخازن.",
    helpStep4: "4. دعم اللغات والاتجاهات: يدعم التطبيق الكتابة والاتجاه من اليمين إلى اليسار (RTL) للغة العربية والبارسية.",
    helpIndexedDB: "يعمل بواسطة قاعدة بيانات المتصفح المحلية (IndexedDB). خصوصية وأمان 100%.",

    statusGreen: "آمن",
    statusOrange: "ينتهي قريبًا",
    statusRed: "منتهي / ينتهي اليوم",
    statusGray: "مؤرشف / مستهلك",

    reportsTitle: "تقارير وتحليلات المخزون",
    expiringIn7: "ينتهي خلال 7 أيام",
    expiringIn15: "ينتهي خلال 15 يومًا",
    distributionCategory: "العناصر حسب الفئة",
    distributionLocation: "العناصر حسب الموقع",
    noData: "لا توجد بيانات متاحة حاليًا."
  },
  es: {
    appName: "ShelfGuard Pro",
    localDataWarning: "Todos los datos se almacenan de forma segura de manera local en este dispositivo. Borrar los datos del navegador puede eliminar tu inventario. ¡Crea copias de seguridad regularmente!",
    login: "Iniciar Sesión",
    register: "Crear Perfil",
    username: "Usuario",
    password: "Contraseña",
    loginBtn: "Entrar",
    registerBtn: "Crear y Entrar",
    createProfile: "Crear Nuevo Perfil Local",
    logout: "Cerrar Sesión",
    deleteProfile: "Eliminar Perfil",
    deleteProfileConfirm: "¿Estás absolutamente seguro de que quieres eliminar este perfil? ¡Todo el inventario guardado localmente para este usuario se eliminará permanentemente!",
    profileDeletedMsg: "Perfil eliminado correctamente.",
    profileCreatedMsg: "¡Perfil creado y sesión iniciada!",
    welcomeBackMsg: "¡Bienvenido de nuevo!",
    passwordError: "Contraseña incorrecta.",
    userExistsError: "El usuario ya existe localmente.",
    fillAllFieldsError: "Por favor complete todos los campos obligatorios.",

    dashboard: "Tablero",
    inventory: "Inventario",
    quickAdd: "Añadir Rápido",
    categories: "Categorías",
    locations: "Ubicaciones",
    reports: "Reportes",
    settings: "Configuración",
    help: "Guía de Ayuda",
    backupImportExport: "Copia de Seguridad",

    totalProducts: "Artículos Totales",
    safeProducts: "Artículos Seguros",
    soonExpiring: "Próximos a Vencer",
    expired: "Artículos Vencidos",
    consumedArchived: "Consumidos / Archivados",
    todayPriority: "Prioridades de Hoy",
    noPriorityItems: "No hay artículos que venzan hoy o vencidos. ¡Buen trabajo!",

    searchPlaceholder: "Buscar por nombre de producto...",
    filterStatus: "Estado",
    all: "Todos los Estados",
    safe: "Seguro (>15 Días)",
    expiringSoon: "Próximo a Vencer (1-15 Días)",
    expiredStatus: "Vencido / Vence Hoy",
    consumed: "Consumido",
    archived: "Archivado",
    sortBy: "Ordenar Por",
    expiryNearest: "Vencimiento: más cercano",
    expiryFurthest: "Vencimiento: más lejano",
    newest: "Agregado recientemente",
    oldest: "Agregado antes",
    nameAZ: "Nombre: A - Z",
    nameZA: "Nombre: Z - A",
    quantityHigh: "Cantidad: mayor a menor",
    quantityLow: "Cantidad: menor a mayor",

    productName: "Nombre del Producto",
    expiryDate: "Fecha de Vencimiento",
    quantity: "Cantidad",
    category: "Categoría",
    location: "Ubicación",
    notes: "Notas",
    photo: "Imagen de Producto",
    takePhoto: "Abrir Cámara",
    retakePhoto: "Tomar de Nuevo",
    saveNext: "Guardar y Siguiente (Cámara)",
    saveClose: "Guardar y Cerrar",
    saveChanges: "Guardar Cambios",
    cancel: "Cancelar",
    delete: "Eliminar Artículo",
    duplicate: "Duplicar",
    markConsumed: "Marcar como Consumido",
    markArchived: "Archivar Artículo",
    markActive: "Restaurar a Activo",
    details: "Detalles del Producto",
    daysRemaining: "días restantes",
    expiredLabel: "Vencido",
    expiresTodayLabel: "¡Vence hoy!",
    expiresInDaysLabel: "Vence en {days} días",

    todayBtn: "Hoy",
    plus7Days: "+7 Días",
    plus10Days: "+10 Días",
    plus15Days: "+15 Días",
    plus1Month: "+1 Mes",
    plus3Months: "+3 Meses",
    plus6Months: "+6 Meses",
    plus1Year: "+1 Año",

    customCategories: "Categorías Personalizadas",
    customLocations: "Ubicaciones Personalizadas",
    addCategory: "Añadir Categoría",
    addLocation: "Añadir Ubicación",
    categoryName: "Nombre de Categoría",
    locationName: "Nombre de Ubicación",
    addBtn: "Añadir",

    notificationsTitle: "Alertas Locales del Navegador (Notificaciones)",
    notify15: "Notificar 15 días antes de vencer",
    notify10: "Notificar 10 días antes de vencer",
    notify5: "Notificar 5 días antes de vencer",
    notify1: "Notificar 1 día antes de vencer",
    notifyToday: "Notificar el día de vencimiento",
    backupReminder: "Recordatorio de Copia",
    theme: "Modo Visual",
    light: "Claro",
    dark: "Oscuro",
    language: "Idioma de la App",

    exportJSON: "Exportar Datos (JSON)",
    importJSON: "Importar Datos (JSON)",
    exportCSV: "Exportar Inventario (CSV)",
    printReport: "Imprimir Reporte Resumen",
    backupWarningText: "Dado que la aplicación funciona offline, sus datos se guardan de forma local. En caso de reiniciar o limpiar el navegador, se perderán. ¡Exporta tus copias regularmente!",
    importSuccess: "¡Datos importados correctamente!",
    importError: "Estructura de archivo de copia JSON no válida.",

    helpTitle: "Guía de ShelfGuard Pro",
    helpWelcome: "¡Bienvenido! ShelfGuard Pro está diseñado para el control rápido de fechas de vencimiento de productos en almacenes y tiendas de forma totalmente local.",
    helpStep1: "1. Añadir Rápido: Toma una foto, ingresa la fecha con los botones de acceso directo y presiona 'Guardar y Siguiente' para abrir la cámara de inmediato para el próximo artículo.",
    helpStep2: "2. Código de Colores: Verde (>15 días), naranja (1-15 días), rojo (vencido/hoy) o gris.",
    helpStep3: "3. Perfiles Locales: Crea cuentas locales independientes con inventarios aislados.",
    helpStep4: "4. Multidioma y RTL: Soporte para árabe, persa, español, inglés, etc.",
    helpIndexedDB: "Desarrollado con la tecnología de base de datos local IndexedDB. 100% privado y offline.",

    statusGreen: "Seguro",
    statusOrange: "Próximo a Vencer",
    statusRed: "Vencido / Vence Hoy",
    statusGray: "Archivado / Consumido",

    reportsTitle: "Informes y Análisis de Inventario",
    expiringIn7: "Vence en 7 días",
    expiringIn15: "Vence en 15 días",
    distributionCategory: "Artículos por Categoría",
    distributionLocation: "Artículos por Ubicación",
    noData: "No hay datos disponibles."
  }
};
