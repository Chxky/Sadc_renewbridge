import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/load_shedding_schedule.dart';
import '../models/solar_installer.dart';
import '../models/critical_facility.dart';
import '../models/alert_model.dart';

class MockDataService {
  MockDataService._();

  static List<LoadSheddingSchedule> getMockSchedules() {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final tomorrow = today.add(const Duration(days: 1));
    final dayAfter = today.add(const Duration(days: 2));

    return [
      LoadSheddingSchedule(
        scheduleId: 'sched_001',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare Central',
        date: yesterday,
        startTime: '06:00',
        endTime: '10:00',
        stage: 2,
        source: 'ZETDC',
        lastUpdated: yesterday.subtract(const Duration(hours: 2)),
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_002',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare Central',
        date: today,
        startTime: '06:00',
        endTime: '10:00',
        stage: 2,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_003',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare Central',
        date: tomorrow,
        startTime: '06:00',
        endTime: '10:00',
        stage: 2,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_004',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare East',
        date: today,
        startTime: '10:00',
        endTime: '14:00',
        stage: 3,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_005',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare East',
        date: tomorrow,
        startTime: '10:00',
        endTime: '14:00',
        stage: 3,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_006',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Bulawayo Central',
        date: today,
        startTime: '14:00',
        endTime: '18:00',
        stage: 4,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_007',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Bulawayo Central',
        date: tomorrow,
        startTime: '14:00',
        endTime: '18:00',
        stage: 4,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_008',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Bulawayo North',
        date: today,
        startTime: '18:00',
        endTime: '22:00',
        stage: 1,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_009',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Mutare City',
        date: yesterday,
        startTime: '06:00',
        endTime: '12:00',
        stage: 6,
        source: 'ZETDC',
        lastUpdated: yesterday.subtract(const Duration(hours: 4)),
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_010',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Mutare City',
        date: today,
        startTime: '06:00',
        endTime: '12:00',
        stage: 6,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_011',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Mutare City',
        date: tomorrow,
        startTime: '06:00',
        endTime: '12:00',
        stage: 6,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_012',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Gweru CBD',
        date: today,
        startTime: '08:00',
        endTime: '12:00',
        stage: 3,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_013',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Gweru CBD',
        date: tomorrow,
        startTime: '08:00',
        endTime: '12:00',
        stage: 3,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_014',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Masvingo Town',
        date: today,
        startTime: '12:00',
        endTime: '16:00',
        stage: 5,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_015',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Masvingo Town',
        date: tomorrow,
        startTime: '12:00',
        endTime: '16:00',
        stage: 5,
        source: 'ZETDC',
        lastUpdated: today,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_016',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Harare South',
        date: today,
        startTime: '20:00',
        endTime: '00:00',
        stage: 8,
        source: 'ZETDC',
        lastUpdated: yesterday,
      ),
      LoadSheddingSchedule(
        scheduleId: 'sched_017',
        utility: 'ZESA (Zimbabwe)',
        areaCode: 'Bulawayo South',
        date: dayAfter,
        startTime: '06:00',
        endTime: '10:00',
        stage: 2,
        source: 'ZETDC',
        lastUpdated: today,
      ),
    ];
  }

  static List<SolarInstaller> getMockInstallers() {
    return [
      SolarInstaller(
        installerId: 'inst_001',
        companyName: 'SunPower Zimbabwe',
        services: ['Residential Installation', 'Commercial Installation', 'Maintenance'],
        phone: '+263 77 123 4567',
        email: 'info@sunpowerzw.co.zw',
        website: 'https://sunpowerzw.co.zw',
        rating: 4.8,
        verified: true,
        serviceAreas: ['Harare', 'Bulawayo', 'Mutare'],
        description: 'Leading solar provider in Zimbabwe with over 10 years experience in off-grid and grid-tie systems.',
        quoteRequests: 45,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash', 'Bank Transfer', 'Credit Card'],
      ),
      SolarInstaller(
        installerId: 'inst_002',
        companyName: 'GreenEnergy ZW',
        services: ['Residential Installation', 'Battery Backup Systems'],
        phone: '+263 78 234 5678',
        email: 'info@greenenergyzw.com',
        rating: 4.5,
        verified: true,
        serviceAreas: ['Harare', 'Chitungwiza'],
        description: 'Specialising in residential solar and battery backup solutions.',
        quoteRequests: 32,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash', 'Bank Transfer'],
      ),
      SolarInstaller(
        installerId: 'inst_003',
        companyName: 'SolarTech Solutions',
        services: ['Commercial Installation', 'Industrial Installation', 'Solar Water Pumps'],
        phone: '+263 71 345 6789',
        rating: 4.2,
        verified: true,
        serviceAreas: ['Bulawayo', 'Gwanda', 'Plumtree'],
        description: 'Trusted commercial and industrial solar installer serving Matabeleland.',
        quoteRequests: 18,
      ),
      SolarInstaller(
        installerId: 'inst_004',
        companyName: 'Bright Future Solar',
        services: ['Residential Installation', 'Maintenance', 'Solar Geysers'],
        phone: '+263 77 456 7890',
        email: 'info@brightfuture.co.zw',
        rating: 4.0,
        verified: true,
        serviceAreas: ['Mutare', 'Rusape', 'Chipinge'],
        description: 'Serving Manicaland with affordable solar solutions for homes.',
        quoteRequests: 27,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash'],
      ),
      SolarInstaller(
        installerId: 'inst_005',
        companyName: 'EcoSolar Midlands',
        services: ['Residential Installation', 'Commercial Installation', 'Maintenance', 'Solar Security Lights'],
        phone: '+263 78 567 8901',
        rating: 3.8,
        verified: false,
        serviceAreas: ['Gweru', 'Kwekwe', 'Zvishavane'],
        description: 'Affordable solar installations across the Midlands province.',
        quoteRequests: 12,
      ),
      SolarInstaller(
        installerId: 'inst_006',
        companyName: 'PowerUp Africa',
        services: ['Industrial Installation', 'Consulting', 'System Design'],
        phone: '+263 71 678 9012',
        email: 'sales@powerupafrica.com',
        website: 'https://powerupafrica.com',
        rating: 4.9,
        verified: true,
        serviceAreas: ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo'],
        description: 'Premium industrial solar solutions and energy consulting firm.',
        quoteRequests: 61,
        acceptedCurrencies: ['USD'],
        paymentGateways: ['Bank Transfer', 'Credit Card'],
      ),
      SolarInstaller(
        installerId: 'inst_007',
        companyName: 'Solar King Zimbabwe',
        services: ['Residential Installation', 'Battery Backup Systems', 'Solar Water Pumps'],
        phone: '+263 77 789 0123',
        rating: 3.5,
        verified: false,
        serviceAreas: ['Masvingo', 'Chiredzi'],
        description: 'Growing solar company serving the lowveld region.',
        quoteRequests: 8,
      ),
      SolarInstaller(
        installerId: 'inst_008',
        companyName: 'CleanTech ZW',
        services: ['Commercial Installation', 'Solar Geysers', 'Maintenance'],
        phone: '+263 78 890 1234',
        email: 'info@cleantechzw.co.zw',
        rating: 4.3,
        verified: true,
        serviceAreas: ['Harare', 'Bulawayo'],
        description: 'Commercial solar specialists with a focus on solar water heating.',
        quoteRequests: 23,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash', 'Bank Transfer'],
      ),
      SolarInstaller(
        installerId: 'inst_009',
        companyName: 'Rural Sun Initiative',
        services: ['Residential Installation', 'Solar Water Pumps', 'Off-grid Systems'],
        phone: '+263 71 901 2345',
        rating: 4.6,
        verified: true,
        serviceAreas: ['Harare', 'Mutare', 'Masvingo', 'Rural Areas'],
        description: 'Non-profit focused solar installer bringing power to rural communities.',
        quoteRequests: 35,
        acceptedCurrencies: ['USD'],
        paymentGateways: ['EcoCash'],
      ),
      SolarInstaller(
        installerId: 'inst_010',
        companyName: 'Harare Solar Hub',
        services: ['Residential Installation', 'Commercial Installation', 'Maintenance', 'Consulting'],
        phone: '+263 77 012 3456',
        email: 'hello@hararesolar.co.zw',
        website: 'https://hararesolar.co.zw',
        rating: 4.1,
        verified: true,
        serviceAreas: ['Harare', 'Norton', 'Beatrice'],
        description: 'Your one-stop solar shop in Harare — from consultation to installation.',
        quoteRequests: 19,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash', 'Bank Transfer', 'Swipe'],
      ),
      SolarInstaller(
        installerId: 'inst_011',
        companyName: 'OffGrid Zimbabwe',
        services: ['Off-grid Systems', 'Battery Backup Systems', 'Consulting'],
        phone: '+263 78 123 4567',
        rating: 3.2,
        verified: false,
        serviceAreas: ['Bulawayo', 'Victoria Falls'],
        description: 'Specialists in off-grid and backup power solutions.',
        quoteRequests: 5,
      ),
      SolarInstaller(
        installerId: 'inst_012',
        companyName: 'SolarLink Africa',
        services: ['Residential Installation', 'Commercial Installation', 'Industrial Installation', 'Maintenance'],
        phone: '+263 71 234 5678',
        email: 'info@solarlinkafrica.com',
        website: 'https://solarlinkafrica.com',
        rating: 4.7,
        verified: true,
        serviceAreas: ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo', 'Kadoma'],
        description: 'Nationwide solar installer covering all major Zimbabwean cities.',
        quoteRequests: 52,
        acceptedCurrencies: ['USD', 'ZWG'],
        paymentGateways: ['EcoCash', 'Bank Transfer', 'Credit Card', 'Swipe'],
      ),
    ];
  }

  static List<CriticalFacility> getMockFacilities() {
    return [
      CriticalFacility(
        facilityId: 'fac_001',
        name: 'Parirenyatwa Hospital',
        type: 'hospital',
        location: const GeoPoint(-17.7955, 31.0494),
        backupStatus: 'grid_up',
        lastReportedBy: 'user_admin_1',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 3)),
        fuelLevel: 100,
        batteryLevel: 95,
        address: 'Mazowe Street, Harare',
        contactPhone: '+263 4 707 111',
      ),
      CriticalFacility(
        facilityId: 'fac_002',
        name: 'Bulawayo Central Hospital',
        type: 'hospital',
        location: const GeoPoint(-20.1486, 28.5881),
        backupStatus: 'on_generator',
        lastReportedBy: 'user_field_1',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 1)),
        fuelLevel: 65,
        batteryLevel: 80,
        address: '12th Avenue, Bulawayo',
        contactPhone: '+263 9 721 911',
      ),
      CriticalFacility(
        facilityId: 'fac_003',
        name: 'Mutare General Hospital',
        type: 'hospital',
        location: const GeoPoint(-18.9758, 32.6696),
        backupStatus: 'on_battery',
        lastReportedBy: 'user_field_2',
        lastReportedTime: DateTime.now().subtract(const Duration(minutes: 45)),
        fuelLevel: 85,
        batteryLevel: 35,
        address: 'Cnr 3rd Street / Aerodrome Road, Mutare',
        contactPhone: '+263 20 64261',
      ),
      CriticalFacility(
        facilityId: 'fac_004',
        name: 'Gweru General Hospital',
        type: 'hospital',
        location: const GeoPoint(-19.4619, 29.8242),
        backupStatus: 'critical_fuel_low',
        lastReportedBy: 'user_admin_1',
        lastReportedTime: DateTime.now().subtract(const Duration(minutes: 30)),
        fuelLevel: 12,
        batteryLevel: 10,
        address: 'Robert Mugabe Road, Gweru',
        contactPhone: '+263 54 222 823',
      ),
      CriticalFacility(
        facilityId: 'fac_005',
        name: 'Masvingo Provincial Hospital',
        type: 'hospital',
        location: const GeoPoint(-20.0744, 30.8323),
        backupStatus: 'grid_up',
        lastReportedBy: 'user_field_3',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 6)),
        fuelLevel: 100,
        batteryLevel: 100,
        address: '163 Robert Mugabe Road, Masvingo',
        contactPhone: '+263 39 263 077',
      ),
      CriticalFacility(
        facilityId: 'fac_006',
        name: 'Harare Central Clinic',
        type: 'clinic',
        location: const GeoPoint(-17.8298, 31.0505),
        backupStatus: 'on_generator',
        fuelLevel: 45,
        batteryLevel: 60,
        address: '1st Street/Herbert Chitepo Avenue, Harare',
        contactPhone: '+263 4 752 482',
      ),
      CriticalFacility(
        facilityId: 'fac_007',
        name: 'Bulawayo Maternity Clinic',
        type: 'clinic',
        location: const GeoPoint(-20.1563, 28.5822),
        backupStatus: 'unknown',
        address: '15 Fort Street, Bulawayo',
      ),
      CriticalFacility(
        facilityId: 'fac_008',
        name: 'Mutare Polyclinic',
        type: 'clinic',
        location: const GeoPoint(-18.9750, 32.6710),
        backupStatus: 'grid_up',
        lastReportedBy: 'user_field_2',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 2)),
        fuelLevel: 100,
        batteryLevel: 90,
        address: 'Cnr Main Street / Birchenough Road, Mutare',
      ),
      CriticalFacility(
        facilityId: 'fac_009',
        name: 'Chitungwiza Central Hospital',
        type: 'hospital',
        location: const GeoPoint(-18.0031, 31.0787),
        backupStatus: 'on_generator',
        lastReportedBy: 'user_field_1',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 4)),
        fuelLevel: 40,
        batteryLevel: 55,
        address: '16 Seke Road, Chitungwiza',
        contactPhone: '+263 4 700 222',
      ),
      CriticalFacility(
        facilityId: 'fac_010',
        name: 'Kadoma Water Treatment Plant',
        type: 'waterpump',
        location: const GeoPoint(-18.3286, 29.8925),
        backupStatus: 'on_battery',
        lastReportedBy: 'user_field_3',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 5)),
        fuelLevel: 100,
        batteryLevel: 25,
        address: 'Kadoma, Mashonaland West',
      ),
      CriticalFacility(
        facilityId: 'fac_011',
        name: 'Gweru Water Supply Station',
        type: 'waterpump',
        location: const GeoPoint(-19.4545, 29.8192),
        backupStatus: 'critical_fuel_low',
        lastReportedBy: 'user_admin_1',
        lastReportedTime: DateTime.now().subtract(const Duration(hours: 1)),
        fuelLevel: 8,
        batteryLevel: 5,
        address: 'Gweru CBD',
      ),
      CriticalFacility(
        facilityId: 'fac_012',
        name: 'Nkayi Rural Clinic',
        type: 'clinic',
        location: const GeoPoint(-19.0050, 28.8910),
        backupStatus: 'on_battery',
        fuelLevel: 100,
        batteryLevel: 30,
        address: 'Nkayi, Matabeleland North',
      ),
      CriticalFacility(
        facilityId: 'fac_013',
        name: 'Victoria Falls Primary School',
        type: 'school',
        location: const GeoPoint(-17.9248, 25.8574),
        backupStatus: 'grid_up',
        lastReportedBy: 'user_field_1',
        lastReportedTime: DateTime.now().subtract(const Duration(days: 1)),
        fuelLevel: 100,
        batteryLevel: 100,
        address: 'Park Way, Victoria Falls',
      ),
      CriticalFacility(
        facilityId: 'fac_014',
        name: 'Masvingo High School',
        type: 'school',
        location: const GeoPoint(-20.0792, 30.8285),
        backupStatus: 'on_generator',
        fuelLevel: 55,
        batteryLevel: 70,
        address: 'Cnr Main Street / Rotten Row, Masvingo',
      ),
      CriticalFacility(
        facilityId: 'fac_015',
        name: 'Marondera Rural Hospital',
        type: 'hospital',
        location: const GeoPoint(-18.1883, 31.5490),
        backupStatus: 'unknown',
        address: 'Marondera, Mashonaland East',
        contactPhone: '+263 79 224 222',
      ),
    ];
  }

  static List<AlertModel> getMockAlerts() {
    final now = DateTime.now();
    return [
      AlertModel(
        alertId: 'alert_001',
        userId: 'user_citizen_1',
        message: 'Load shedding Stage 4 in Bulawayo Central today 14:00-18:00',
        type: 'load_shedding',
        read: false,
        createdAt: now.subtract(const Duration(hours: 2)),
      ),
      AlertModel(
        alertId: 'alert_002',
        userId: 'user_citizen_1',
        message: 'CRITICAL: Gweru General Hospital has fuel low status',
        type: 'critical_facility',
        read: false,
        createdAt: now.subtract(const Duration(minutes: 30)),
        data: {'facilityId': 'fac_004'},
      ),
      AlertModel(
        alertId: 'alert_003',
        userId: 'user_citizen_1',
        message: 'New solar installer registered in your area: SunPower Zimbabwe',
        type: 'installer',
        read: true,
        createdAt: now.subtract(const Duration(days: 3)),
      ),
      AlertModel(
        alertId: 'alert_004',
        userId: 'user_field_1',
        message: 'Report facility status for Bulawayo Central Hospital due',
        type: 'reminder',
        read: false,
        createdAt: now.subtract(const Duration(hours: 5)),
      ),
      AlertModel(
        alertId: 'alert_005',
        userId: 'user_field_1',
        message: 'CRITICAL: Gweru Water Supply Station fuel critically low (8%)',
        type: 'critical_facility',
        read: false,
        createdAt: now.subtract(const Duration(hours: 1)),
        data: {'facilityId': 'fac_011'},
      ),
      AlertModel(
        alertId: 'alert_006',
        userId: 'user_admin_1',
        message: 'Load shedding Stage 8 implemented for Harare South area',
        type: 'load_shedding',
        read: true,
        createdAt: now.subtract(const Duration(days: 1)),
      ),
      AlertModel(
        alertId: 'alert_007',
        userId: 'user_admin_1',
        message: '3 facilities in Masvingo province have not been updated in 48 hours',
        type: 'reminder',
        read: false,
        createdAt: now.subtract(const Duration(hours: 8)),
      ),
      AlertModel(
        alertId: 'alert_008',
        userId: 'user_admin_1',
        message: 'PowerUp Africa verified — new solar installer added to directory',
        type: 'installer',
        read: true,
        createdAt: now.subtract(const Duration(days: 7)),
      ),
      AlertModel(
        alertId: 'alert_009',
        userId: 'user_citizen_2',
        message: 'Load shedding schedule updated for Harare East — Stage 3',
        type: 'load_shedding',
        read: false,
        createdAt: now.subtract(const Duration(hours: 4)),
      ),
    ];
  }

  static Map<String, dynamic> getMockUser(String uid) {
    late String role;
    late String phone;
    late String fullName;
    late String areaCode;

    if (uid == 'user_admin_1') {
      role = 'admin';
      phone = '+263 77 100 0001';
      fullName = 'Tendai Mukono';
      areaCode = 'Harare Central';
    } else if (uid == 'user_field_1') {
      role = 'field_officer';
      phone = '+263 78 200 0001';
      fullName = 'Sibusiso Ndlovu';
      areaCode = 'Bulawayo Central';
    } else if (uid == 'user_field_2') {
      role = 'field_officer';
      phone = '+263 71 200 0002';
      fullName = 'Rutendo Chigumba';
      areaCode = 'Mutare City';
    } else if (uid == 'user_field_3') {
      role = 'field_officer';
      phone = '+263 77 200 0003';
      fullName = 'Anesu Moyo';
      areaCode = 'Masvingo Town';
    } else if (uid == 'user_citizen_1') {
      role = 'citizen';
      phone = '+263 77 300 0001';
      fullName = 'Tafadzwa Gumbo';
      areaCode = 'Harare Central';
    } else if (uid == 'user_citizen_2') {
      role = 'citizen';
      phone = '+263 78 300 0002';
      fullName = 'Nomsa Khumalo';
      areaCode = 'Bulawayo North';
    } else {
      role = 'citizen';
      phone = '+263 77 999 9999';
      fullName = 'Guest User';
      areaCode = 'General';
    }

    return {
      'uid': uid,
      'phoneNumber': phone,
      'fullName': fullName,
      'areaCode': areaCode,
      'preferredLanguage': 'en',
      'fcmToken': null,
      'role': role,
    };
  }

  static Map<String, dynamic> getMockDashboardStats() {
    return {
      'totalFacilities': 15,
      'criticalFacilities': 2,
      'totalInstallers': 12,
      'verifiedInstallers': 9,
      'totalSchedules': 17,
    };
  }
}
