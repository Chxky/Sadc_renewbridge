import 'package:cloud_firestore/cloud_firestore.dart';

class LoadSheddingSchedule {
  final String? scheduleId;
  final String utility;
  final String areaCode;
  final DateTime date;
  final String startTime;
  final String endTime;
  final int stage;
  final String source;
  final DateTime lastUpdated;

  LoadSheddingSchedule({
    this.scheduleId,
    required this.utility,
    required this.areaCode,
    required this.date,
    required this.startTime,
    required this.endTime,
    this.stage = 1,
    this.source = 'manual',
    DateTime? lastUpdated,
  }) : lastUpdated = lastUpdated ?? DateTime.now();

  Map<String, dynamic> toMap() => {
        'utility': utility,
        'areaCode': areaCode,
        'date': Timestamp.fromDate(date),
        'startTime': startTime,
        'endTime': endTime,
        'stage': stage,
        'source': source,
        'lastUpdated': Timestamp.fromDate(lastUpdated),
      };

  factory LoadSheddingSchedule.fromMap(
    Map<String, dynamic> map,
    String id,
  ) =>
      LoadSheddingSchedule(
        scheduleId: id,
        utility: map['utility'] ?? '',
        areaCode: map['areaCode'] ?? '',
        date: (map['date'] as Timestamp).toDate(),
        startTime: map['startTime'] ?? '',
        endTime: map['endTime'] ?? '',
        stage: map['stage'] ?? 1,
        source: map['source'] ?? 'manual',
        lastUpdated: (map['lastUpdated'] as Timestamp?)?.toDate() ?? DateTime.now(),
      );

  Duration get durationUntilStart {
    final now = DateTime.now();
    final todayStr = now.toIso8601String().substring(0, 10);
    final startDt = DateTime.parse('${todayStr}T$startTime');
    if (startDt.isBefore(now)) {
      return Duration.zero;
    }
    return startDt.difference(now);
  }
}
