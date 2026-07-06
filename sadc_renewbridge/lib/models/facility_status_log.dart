import 'package:cloud_firestore/cloud_firestore.dart';

class FacilityStatusLog {
  final String? logId;
  final String facilityId;
  final String oldStatus;
  final String newStatus;
  final String changedBy;
  final DateTime timestamp;

  FacilityStatusLog({
    this.logId,
    required this.facilityId,
    required this.oldStatus,
    required this.newStatus,
    required this.changedBy,
    DateTime? timestamp,
  }) : timestamp = timestamp ?? DateTime.now();

  Map<String, dynamic> toMap() => {
        'facilityId': facilityId,
        'oldStatus': oldStatus,
        'newStatus': newStatus,
        'changedBy': changedBy,
        'timestamp': Timestamp.fromDate(timestamp),
      };

  factory FacilityStatusLog.fromMap(Map<String, dynamic> map, String id) =>
      FacilityStatusLog(
        logId: id,
        facilityId: map['facilityId'] ?? '',
        oldStatus: map['oldStatus'] ?? '',
        newStatus: map['newStatus'] ?? '',
        changedBy: map['changedBy'] ?? '',
        timestamp: (map['timestamp'] as Timestamp?)?.toDate() ?? DateTime.now(),
      );
}
