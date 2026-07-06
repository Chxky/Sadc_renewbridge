import 'package:flutter/foundation.dart';
import '../models/load_shedding_schedule.dart';
import '../services/firestore_service.dart';
import '../services/offline_cache_service.dart';

class ScheduleProvider extends ChangeNotifier {
  final FirestoreService _firestoreService = FirestoreService();
  List<LoadSheddingSchedule> _schedules = [];
  bool _isLoading = false;
  String? _error;
  String _selectedAreaCode = '';

  List<LoadSheddingSchedule> get schedules => _schedules;
  bool get isLoading => _isLoading;
  String? get error => _error;
  String get selectedAreaCode => _selectedAreaCode;

  List<LoadSheddingSchedule> get upcomingSchedules {
    final now = DateTime.now();
    return _schedules
        .where((s) =>
            s.date.isAfter(now.subtract(const Duration(days: 1))) &&
            s.date.isBefore(now.add(const Duration(days: 7))))
        .toList();
  }

  void setAreaCode(String areaCode) {
    _selectedAreaCode = areaCode;
    notifyListeners();
  }

  void startListening(String? areaCode) {
    _isLoading = true;
    notifyListeners();

    _firestoreService.getSchedulesStream(areaCode).listen((schedules) {
      _schedules = schedules;
      _isLoading = false;
      _cacheSchedulesOffline();
      notifyListeners();
    }, onError: (err) {
      _error = err.toString();
      _isLoading = false;
      _loadFromCache();
      notifyListeners();
    });
  }

  Future<void> _cacheSchedulesOffline() async {
    try {
      final list = _schedules
          .map((s) => {
                'scheduleId': s.scheduleId,
                'utility': s.utility,
                'areaCode': s.areaCode,
                'date': s.date.toIso8601String(),
                'startTime': s.startTime,
                'endTime': s.endTime,
                'stage': s.stage,
                'source': s.source,
                'lastUpdated': s.lastUpdated.toIso8601String(),
              })
          .toList();
      await OfflineCacheService.cacheSchedules(list);
    } catch (_) {}
  }

  Future<void> _loadFromCache() async {
    final cached = await OfflineCacheService.getCachedSchedules(
      areaCode: _selectedAreaCode.isNotEmpty ? _selectedAreaCode : null,
    );
    _schedules = cached
        .map((m) => LoadSheddingSchedule(
              scheduleId: m['scheduleId'],
              utility: m['utility'],
              areaCode: m['areaCode'],
              date: DateTime.parse(m['date']),
              startTime: m['startTime'],
              endTime: m['endTime'],
              stage: m['stage'],
              source: m['source'],
              lastUpdated: DateTime.parse(m['lastUpdated']),
            ))
        .toList();
  }
}
