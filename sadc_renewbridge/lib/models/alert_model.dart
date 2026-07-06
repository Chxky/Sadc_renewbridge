import 'package:cloud_firestore/cloud_firestore.dart';

class AlertModel {
  final String? alertId;
  final String userId;
  final String message;
  final String type;
  final bool read;
  final DateTime createdAt;
  final Map<String, dynamic>? data;

  AlertModel({
    this.alertId,
    required this.userId,
    required this.message,
    required this.type,
    this.read = false,
    DateTime? createdAt,
    this.data,
  }) : createdAt = createdAt ?? DateTime.now();

  Map<String, dynamic> toMap() => {
        'userId': userId,
        'message': message,
        'type': type,
        'read': read,
        'createdAt': Timestamp.fromDate(createdAt),
        'data': data,
      };

  factory AlertModel.fromMap(Map<String, dynamic> map, String id) =>
      AlertModel(
        alertId: id,
        userId: map['userId'] ?? '',
        message: map['message'] ?? '',
        type: map['type'] ?? '',
        read: map['read'] ?? false,
        createdAt: (map['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
        data: map['data'] as Map<String, dynamic>?,
      );
}
