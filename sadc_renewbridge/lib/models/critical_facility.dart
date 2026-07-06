import 'package:cloud_firestore/cloud_firestore.dart';

class CriticalFacility {
  final String? facilityId;
  final String name;
  final String type;
  final GeoPoint location;
  final String backupStatus;
  final String? lastReportedBy;
  final DateTime? lastReportedTime;
  final double? fuelLevel;
  final double? batteryLevel;
  final String? address;
  final String? contactPhone;

  CriticalFacility({
    this.facilityId,
    required this.name,
    required this.type,
    required this.location,
    this.backupStatus = 'unknown',
    this.lastReportedBy,
    this.lastReportedTime,
    this.fuelLevel,
    this.batteryLevel,
    this.address,
    this.contactPhone,
  });

  Map<String, dynamic> toMap() => {
        'name': name,
        'type': type,
        'location': location,
        'backupStatus': backupStatus,
        'lastReportedBy': lastReportedBy,
        'lastReportedTime':
            lastReportedTime != null ? Timestamp.fromDate(lastReportedTime!) : null,
        'fuelLevel': fuelLevel,
        'batteryLevel': batteryLevel,
        'address': address,
        'contactPhone': contactPhone,
      };

  factory CriticalFacility.fromMap(Map<String, dynamic> map, String id) =>
      CriticalFacility(
        facilityId: id,
        name: map['name'] ?? '',
        type: map['type'] ?? '',
        location: map['location'] ?? const GeoPoint(0, 0),
        backupStatus: map['backupStatus'] ?? 'unknown',
        lastReportedBy: map['lastReportedBy'],
        lastReportedTime: (map['lastReportedTime'] as Timestamp?)?.toDate(),
        fuelLevel: (map['fuelLevel'] as num?)?.toDouble(),
        batteryLevel: (map['batteryLevel'] as num?)?.toDouble(),
        address: map['address'],
        contactPhone: map['contactPhone'],
      );

  Map<String, dynamic> toGeoJsonFeature() => {
        'type': 'Feature',
        'geometry': {
          'type': 'Point',
          'coordinates': [location.longitude, location.latitude],
        },
        'properties': {
          'id': facilityId,
          'name': name,
          'type': type,
          'backupStatus': backupStatus,
          'fuelLevel': fuelLevel,
          'batteryLevel': batteryLevel,
        },
      };
}
