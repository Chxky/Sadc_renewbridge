import 'dart:async';

class Database {
  Future<void> close() async {}
  Batch batch() => Batch();
  Future<List<Map<String, dynamic>>> query(
    String table, {
    bool? distinct,
    List<String>? columns,
    String? where,
    List<Object?>? whereArgs,
    String? groupBy,
    String? having,
    String? orderBy,
    int? limit,
    int? offset,
    String? conflictAlgorithm,
  }) async =>
      [];
  Future<List<Map<String, dynamic>>> rawQuery(
    String sql, [
    List<Object?>? arguments,
  ]) async =>
      [];
  Future<int> delete(
    String table, {
    String? where,
    List<Object?>? whereArgs,
  }) async =>
      0;
  Future<int> insert(
    String table,
    Map<String, Object?> values, {
    String? nullColumnHack,
    String? conflictAlgorithm,
  }) async =>
      0;
  Future<int> update(
    String table,
    Map<String, Object?> values, {
    String? where,
    List<Object?>? whereArgs,
    String? conflictAlgorithm,
  }) async =>
      0;
  Future<void> execute(String sql, [List<Object?>? arguments]) async {}
}

class Batch {
  void delete(String table, {String? where, List<Object?>? whereArgs}) {}
  void insert(String table, Map<String, Object?> values,
      {String? nullColumnHack, String? conflictAlgorithm}) {}
  void update(String table, Map<String, Object?> values,
      {String? where, List<Object?>? whereArgs, String? conflictAlgorithm}) {}
  Future<List<Object?>> commit({bool noResult = false}) async => [];
}

Future<String> getDatabasesPath() async => '';

Future<Database> openDatabase(
  String path, {
  int? version,
  void Function(Database, int)? onCreate,
}) async =>
    Database();

class Sqflite {
  static int? firstIntValue(List<Map<String, dynamic>>? list) {
    if (list == null || list.isEmpty) return null;
    return list.first.values.first as int?;
  }
}
