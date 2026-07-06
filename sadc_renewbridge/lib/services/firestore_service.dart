import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_core/firebase_core.dart';
import '../config/constants.dart';
import '../models/load_shedding_schedule.dart';
import '../models/solar_installer.dart';
import '../models/critical_facility.dart';
import '../models/alert_model.dart';
import '../models/facility_status_log.dart';
import 'mock_data_service.dart';

bool get _useMocks {
  if (kIsWeb) {
    try {
      final app = Firebase.app();
      final opts = app.options;
      return opts.projectId == 'sadc-renewbridge' || opts.apiKey.startsWith('mock-');
    } catch (_) {
      return true;
    }
  }
  return false;
}

class FirestoreService {
  final FirebaseFirestore? _db;

  FirestoreService() : _db = _useMocks ? null : FirebaseFirestore.instance;

  bool get isMock => _db == null;

  CollectionReference? get _schedules =>
      _db?.collection(AppConstants.firestoreSchedules);
  CollectionReference? get _installers =>
      _db?.collection(AppConstants.firestoreInstallers);
  CollectionReference? get _facilities =>
      _db?.collection(AppConstants.firestoreFacilities);
  CollectionReference? get _statusLogs =>
      _db?.collection(AppConstants.firestoreStatusLogs);
  CollectionReference? get _alerts =>
      _db?.collection(AppConstants.firestoreAlerts);

  Stream<List<LoadSheddingSchedule>> getSchedulesStream(String? areaCode) {
    if (isMock) {
      return Stream.value(MockDataService.getMockSchedules());
    }
    Query query = _schedules!.orderBy('date', descending: false);
    if (areaCode != null && areaCode.isNotEmpty && areaCode != 'General') {
      query = query.where('areaCode', isEqualTo: areaCode);
    }
    return query.snapshots().map((snapshot) => snapshot.docs
        .map((doc) => LoadSheddingSchedule.fromMap(
              doc.data() as Map<String, dynamic>,
              doc.id,
            ))
        .toList());
  }

  Future<List<LoadSheddingSchedule>> getSchedulesForArea(String areaCode) async {
    if (isMock) {
      return MockDataService.getMockSchedules()
          .where((s) => s.areaCode == areaCode)
          .toList();
    }
    final snapshot = await _schedules!
        .where('areaCode', isEqualTo: areaCode)
        .orderBy('date', descending: false)
        .limit(7)
        .get();
    return snapshot.docs
        .map((doc) => LoadSheddingSchedule.fromMap(
              doc.data() as Map<String, dynamic>,
              doc.id,
            ))
        .toList();
  }

  Stream<List<SolarInstaller>> getInstallersStream() {
    if (isMock) {
      return Stream.value(MockDataService.getMockInstallers());
    }
    return _installers!.snapshots().map((snapshot) => snapshot.docs
        .map((doc) => SolarInstaller.fromMap(
              doc.data() as Map<String, dynamic>,
              doc.id,
            ))
        .toList());
  }

  Stream<List<CriticalFacility>> getFacilitiesStream() {
    if (isMock) {
      return Stream.value(MockDataService.getMockFacilities());
    }
    return _facilities!.snapshots().map((snapshot) => snapshot.docs
        .map((doc) => CriticalFacility.fromMap(
              doc.data() as Map<String, dynamic>,
              doc.id,
            ))
        .toList());
  }

  Stream<List<AlertModel>> getAlertsStream(String userId) {
    if (isMock) {
      return Stream.value(MockDataService.getMockAlerts());
    }
    return _alerts!
        .where('userId', isEqualTo: userId)
        .orderBy('createdAt', descending: true)
        .limit(50)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => AlertModel.fromMap(
                  doc.data() as Map<String, dynamic>,
                  doc.id,
                ))
            .toList());
  }

  Future<Map<String, dynamic>> getDashboardStats() async {
    if (isMock) {
      return MockDataService.getMockDashboardStats();
    }
    final facilities = await _facilities!.get();
    final installers = await _installers!.get();
    final schedules = await _schedules!.get();

    final criticalCount = facilities.docs
        .where((d) => (d.data() as Map<String, dynamic>)['backupStatus'] == 'critical_fuel_low')
        .length;
    final verifiedInstallers =
        installers.docs.where((d) => (d.data() as Map<String, dynamic>)['verified'] == true).length;

    return {
      'totalFacilities': facilities.docs.length,
      'criticalFacilities': criticalCount,
      'totalInstallers': installers.docs.length,
      'verifiedInstallers': verifiedInstallers,
      'totalSchedules': schedules.docs.length,
    };
  }

  Future<String> getFacilitiesGeoJson() async {
    if (isMock) {
      final facilities = MockDataService.getMockFacilities();
      final features = facilities.map((f) {
        return {
          'type': 'Feature',
          'geometry': {
            'type': 'Point',
            'coordinates': [f.location.longitude, f.location.latitude],
          },
          'properties': {
            'id': f.facilityId,
            'name': f.name,
            'type': f.type,
            'backupStatus': f.backupStatus,
          },
        };
      }).toList();
      return jsonEncode({
        'type': 'FeatureCollection',
        'features': features,
      });
    }
    final facilities = await _facilities!.get();
    final features = facilities.docs.map((doc) {
      final data = doc.data() as Map<String, dynamic>;
      final location = data['location'] as GeoPoint;
      return {
        'type': 'Feature',
        'geometry': {
          'type': 'Point',
          'coordinates': [location.longitude, location.latitude],
        },
        'properties': {
          'id': doc.id,
          'name': data['name'],
          'type': data['type'],
          'backupStatus': data['backupStatus'],
        },
      };
    }).toList();

    return jsonEncode({
      'type': 'FeatureCollection',
      'features': features,
    });
  }

  Future<void> reportFacilityStatus(
    String facilityId,
    String newStatus,
    String userId, {
    double? fuelLevel,
    double? batteryLevel,
  }) async {
    if (isMock) return;
    final facilityRef = _facilities!.doc(facilityId);
    final oldDoc = await facilityRef.get();
    final oldData = oldDoc.data() as Map<String, dynamic>?;
    final oldStatus = oldData?['backupStatus'] ?? 'unknown';

    await _db!.runTransaction((transaction) async {
      transaction.update(facilityRef, {
        'backupStatus': newStatus,
        'lastReportedBy': userId,
        'lastReportedTime': FieldValue.serverTimestamp(),
        if (fuelLevel != null) 'fuelLevel': fuelLevel,
        if (batteryLevel != null) 'batteryLevel': batteryLevel,
      });

      transaction.set(
        _statusLogs!.doc(),
        FacilityStatusLog(
          facilityId: facilityId,
          oldStatus: oldStatus,
          newStatus: newStatus,
          changedBy: userId,
        ).toMap(),
      );
    });

    if (newStatus == 'critical_fuel_low') {
      await _generateCriticalAlert(facilityId);
    }
  }

  Future<void> _generateCriticalAlert(String facilityId) async {
    if (isMock) return;
    final facility = await _facilities!.doc(facilityId).get();
    if (!facility.exists) return;

    final dataMap = facility.data() as Map<String, dynamic>?;
    final name = dataMap?['name'] ?? 'Unknown facility';
    final usersWithAlerts = await _db!
        .collection(AppConstants.firestoreUsers)
        .where('role', whereIn: ['field_officer', 'admin'])
        .get();

    final batch = _db!.batch();
    for (var user in usersWithAlerts.docs) {
      final alertRef = _alerts!.doc();
      batch.set(
        alertRef,
        AlertModel(
          userId: user.id,
          message: 'CRITICAL: $name has fuel low status',
          type: 'critical_facility',
          data: {'facilityId': facilityId},
        ).toMap(),
      );
    }
    await batch.commit();
  }

  Future<void> requestSolarQuote(
    String installerId,
    String userName,
    String userPhone,
    String area,
  ) async {
    if (isMock) return;
    final installer = await _installers!.doc(installerId).get();
    if (!installer.exists) return;

    await _installers!.doc(installerId).update({
      'quoteRequests': FieldValue.increment(1),
    });
  }

  Future<void> markAlertRead(String alertId) async {
    if (isMock) return;
    await _alerts!.doc(alertId).update({'read': true});
  }

  Future<void> markAllAlertsRead(String userId) async {
    if (isMock) return;
    final unread = await _alerts!
        .where('userId', isEqualTo: userId)
        .where('read', isEqualTo: false)
        .get();
    final batch = _db!.batch();
    for (var doc in unread.docs) {
      batch.update(doc.reference, {'read': true});
    }
    await batch.commit();
  }
}
