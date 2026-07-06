import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:sqflite/sqflite.dart' if (dart.library.html) 'sqflite_stub.dart';
import 'package:path/path.dart' as path;

bool _isWebSupported() => !kIsWeb;

class OfflineCacheService {
  static Database? _database;

  static Future<Database> get database async {
    if (!_isWebSupported()) throw UnsupportedError('sqflite not available on web');
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  static Future<Database> _initDatabase() async {
    final dbPath = await getDatabasesPath();
    final p = path.join(dbPath, 'renewbridge_cache.db');

    return openDatabase(
      p,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE schedule_cache (
            id TEXT PRIMARY KEY,
            utility TEXT,
            areaCode TEXT,
            data TEXT,
            syncedAt TEXT
          )
        ''');
        await db.execute('''
          CREATE TABLE facility_cache (
            id TEXT PRIMARY KEY,
            data TEXT,
            syncedAt TEXT
          )
        ''');
        await db.execute('''
          CREATE TABLE installer_cache (
            id TEXT PRIMARY KEY,
            data TEXT,
            syncedAt TEXT
          )
        ''');
        await db.execute('''
          CREATE TABLE alert_cache (
            id TEXT PRIMARY KEY,
            userId TEXT,
            data TEXT,
            syncedAt TEXT
          )
        ''');
      },
    );
  }

  static Future<void> cacheSchedules(List<Map<String, dynamic>> schedules) async {
    final db = await database;
    final batch = db.batch();
    final now = DateTime.now().toIso8601String();

    batch.delete('schedule_cache');
    for (var schedule in schedules) {
      batch.insert('schedule_cache', {
        'id': schedule['scheduleId'],
        'utility': schedule['utility'],
        'areaCode': schedule['areaCode'],
        'data': jsonEncode(schedule),
        'syncedAt': now,
      });
    }
    await batch.commit(noResult: true);
  }

  static Future<List<Map<String, dynamic>>> getCachedSchedules({
    String? areaCode,
  }) async {
    final db = await database;
    List<Map<String, dynamic>> rows;
    if (areaCode != null) {
      rows = await db.query(
        'schedule_cache',
        where: 'areaCode = ?',
        whereArgs: [areaCode],
      );
    } else {
      rows = await db.query('schedule_cache', orderBy: 'syncedAt DESC', limit: 100);
    }
    return rows.map((row) => jsonDecode(row['data'] as String) as Map<String, dynamic>).toList();
  }

  static Future<void> cacheFacilities(List<Map<String, dynamic>> facilities) async {
    final db = await database;
    final batch = db.batch();
    final now = DateTime.now().toIso8601String();

    batch.delete('facility_cache');
    for (var facility in facilities) {
      batch.insert('facility_cache', {
        'id': facility['facilityId'],
        'data': jsonEncode(facility),
        'syncedAt': now,
      });
    }
    await batch.commit(noResult: true);
  }

  static Future<List<Map<String, dynamic>>> getCachedFacilities() async {
    final db = await database;
    final rows = await db.query('facility_cache', orderBy: 'syncedAt DESC');
    return rows.map((row) => jsonDecode(row['data'] as String) as Map<String, dynamic>).toList();
  }

  static Future<bool> isCacheStale(String table) async {
    final db = await database;
    final count = Sqflite.firstIntValue(
      await db.rawQuery('SELECT COUNT(*) FROM $table'),
    );
    if (count == null || count == 0) return true;

    final result = await db.rawQuery(
      'SELECT syncedAt FROM $table ORDER BY syncedAt DESC LIMIT 1',
    );
    if (result.isEmpty) return true;

    final lastSync = DateTime.parse(result.first['syncedAt'] as String);
    return DateTime.now().difference(lastSync).inHours > 6;
  }
}
