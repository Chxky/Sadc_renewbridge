import 'package:flutter/foundation.dart';
import '../models/critical_facility.dart';
import '../services/firestore_service.dart';
import '../services/offline_cache_service.dart';
import '../services/auth_service.dart';

class FacilityProvider extends ChangeNotifier {
  final FirestoreService _firestoreService = FirestoreService();
  List<CriticalFacility> _facilities = [];
  bool _isLoading = false;
  String? _error;
  String? _statusFilter;

  List<CriticalFacility> get facilities => _facilities;
  bool get isLoading => _isLoading;
  String? get error => _error;

  List<CriticalFacility> get filteredFacilities {
    if (_statusFilter == null || _statusFilter == 'all') return _facilities;
    return _facilities.where((f) => f.backupStatus == _statusFilter).toList();
  }

  List<CriticalFacility> get criticalFacilities =>
      _facilities.where((f) => f.backupStatus == 'critical_fuel_low').toList();

  List<CriticalFacility> get gridUpFacilities =>
      _facilities.where((f) => f.backupStatus == 'grid_up').toList();

  void setStatusFilter(String? status) {
    _statusFilter = status;
    notifyListeners();
  }

  void startListening() {
    _isLoading = true;
    notifyListeners();

    _firestoreService.getFacilitiesStream().listen((facilities) {
      _facilities = facilities;
      _isLoading = false;
      _cacheFacilitiesOffline();
      notifyListeners();
    }, onError: (err) {
      _error = err.toString();
      _isLoading = false;
      notifyListeners();
    });
  }

  Future<void> _cacheFacilitiesOffline() async {
    try {
      final list = _facilities
          .map((f) => {
                'facilityId': f.facilityId,
                'name': f.name,
                'type': f.type,
                'location': {
                  'latitude': f.location.latitude,
                  'longitude': f.location.longitude,
                },
                'backupStatus': f.backupStatus,
                'fuelLevel': f.fuelLevel,
                'batteryLevel': f.batteryLevel,
                'lastReportedBy': f.lastReportedBy,
                'lastReportedTime': f.lastReportedTime?.toIso8601String(),
              })
          .toList();
      await OfflineCacheService.cacheFacilities(list);
    } catch (_) {}
  }

  Future<void> reportStatus(
    String facilityId,
    String status, {
    double? fuelLevel,
    double? batteryLevel,
  }) async {
    final userId = AuthService().currentUser?.uid ?? 'anonymous';
    await _firestoreService.reportFacilityStatus(
      facilityId,
      status,
      userId,
      fuelLevel: fuelLevel,
      batteryLevel: batteryLevel,
    );
  }

  Map<String, int> get facilityTypeCounts {
    final counts = <String, int>{};
    for (var f in _facilities) {
      counts[f.type] = (counts[f.type] ?? 0) + 1;
    }
    return counts;
  }

  Map<String, int> get statusCounts {
    final counts = <String, int>{};
    for (var f in _facilities) {
      counts[f.backupStatus] = (counts[f.backupStatus] ?? 0) + 1;
    }
    return counts;
  }
}
