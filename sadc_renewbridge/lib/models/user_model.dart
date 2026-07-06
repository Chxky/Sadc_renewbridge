class UserModel {
  final String uid;
  final String phoneNumber;
  final String fullName;
  final String areaCode;
  final String preferredLanguage;
  final String? fcmToken;
  final String role;

  UserModel({
    required this.uid,
    required this.phoneNumber,
    required this.fullName,
    required this.areaCode,
    this.preferredLanguage = 'en',
    this.fcmToken,
    this.role = 'citizen',
  });

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'phoneNumber': phoneNumber,
        'fullName': fullName,
        'areaCode': areaCode,
        'preferredLanguage': preferredLanguage,
        'fcmToken': fcmToken,
        'role': role,
      };

  factory UserModel.fromMap(Map<String, dynamic> map, String uid) => UserModel(
        uid: uid,
        phoneNumber: map['phoneNumber'] ?? '',
        fullName: map['fullName'] ?? '',
        areaCode: map['areaCode'] ?? '',
        preferredLanguage: map['preferredLanguage'] ?? 'en',
        fcmToken: map['fcmToken'],
        role: map['role'] ?? 'citizen',
      );

  UserModel copyWith({
    String? fullName,
    String? areaCode,
    String? preferredLanguage,
    String? fcmToken,
    String? role,
  }) =>
      UserModel(
        uid: uid,
        phoneNumber: phoneNumber,
        fullName: fullName ?? this.fullName,
        areaCode: areaCode ?? this.areaCode,
        preferredLanguage: preferredLanguage ?? this.preferredLanguage,
        fcmToken: fcmToken ?? this.fcmToken,
        role: role ?? this.role,
      );
}
