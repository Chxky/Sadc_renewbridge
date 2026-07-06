class AppConstants {
  AppConstants._();

  static const String appName = 'SADC RenewBridge';
  static const String appVersion = '1.0.0';

  static const String ussdCode = '*123#';

  static const List<String> supportedLanguages = [
    'en',
    'sn',
    'nd',
    'pt',
    'af',
    'fr',
    'zu',
    'sw',
    'ny',
  ];

  static const Map<String, String> languageNames = {
    'en': 'English',
    'sn': 'chiShona',
    'nd': 'isiNdebele',
    'pt': 'Português',
    'af': 'Afrikaans',
    'fr': 'Français',
    'zu': 'isiZulu',
    'sw': 'Kiswahili',
    'ny': 'Chichewa / Nyanja',
  };

  static const List<String> facilityTypes = [
    'hospital',
    'clinic',
    'school',
    'waterpump',
  ];

  static const Map<String, String> facilityTypeIcons = {
    'hospital': '🏥',
    'clinic': '🏥',
    'school': '🏫',
    'waterpump': '🚰',
  };

  static const List<String> backupStatuses = [
    'grid_up',
    'on_generator',
    'on_battery',
    'unknown',
    'critical_fuel_low',
  ];

  static const Map<String, String> backupStatusLabels = {
    'grid_up': 'Grid Up',
    'on_generator': 'On Generator',
    'on_battery': 'On Battery',
    'unknown': 'Unknown',
    'critical_fuel_low': 'Critical – Fuel Low',
  };

  static const Map<String, String> backupStatusColors = {
    'grid_up': '#00FF88',
    'on_generator': '#FFD54F',
    'on_battery': '#00E5FF',
    'unknown': '#78909C',
    'critical_fuel_low': '#FF5252',
  };

  static const List<String> utilities = [
    'ZESA (Zimbabwe)',
    'Eskom (South Africa)',
    'ZESCO (Zambia)',
    'EDM (Mozambique)',
    'BPC (Botswana)',
    'NamPower (Namibia)',
    'LEC (Lesotho)',
    'SEC (Eswatini)',
  ];

  static const int offlineCacheDays = 7;
  static const int nearestFacilitiesLimit = 20;
  static const double mapDefaultZoom = 6.0;

  static const String firestoreUsers = 'users';
  static const String firestoreSchedules = 'loadsheddingSchedules';
  static const String firestoreInstallers = 'solarInstallers';
  static const String firestoreFacilities = 'criticalFacilities';
  static const String firestoreStatusLogs = 'facilityStatusLogs';
  static const String firestoreAlerts = 'alerts';
}
