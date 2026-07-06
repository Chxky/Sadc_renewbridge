import 'package:flutter/foundation.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import '../services/auth_service.dart';
import '../models/user_model.dart';

class AuthProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();
  UserModel? _user;
  bool _isLoading = true;
  String? _error;
  String? _verificationId;

  UserModel? get user => _user;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _user != null;
  String? get error => _error;
  bool get isAdmin => _user?.role == 'admin';
  bool get isFieldOfficer => _user?.role == 'field_officer';

  AuthProvider() {
    try {
      _authService.authStateChanges.listen(_onAuthStateChanged, onError: (_) {
        _isLoading = false;
        notifyListeners();
      });
    } catch (e) {
      _isLoading = false;
    }
    
    // Safety timeout: if Firebase fails to emit state after 1.5s, drop the loading screen
    Future.delayed(const Duration(milliseconds: 1500), () {
      if (_isLoading) {
        _isLoading = false;
        notifyListeners();
      }
    });
  }

  Future<void> _onAuthStateChanged(User? firebaseUser) async {
    _isLoading = true;
    notifyListeners();

    if (firebaseUser != null) {
      _user = await _authService.getUserData(firebaseUser.uid);
      // Register FCM token on every authenticated session
      _registerFcmToken();
    } else {
      _user = null;
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> sendOtp(String phoneNumber) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      await _authService.sendOtp(phoneNumber, (verificationId) {
        _verificationId = verificationId;
        _isLoading = false;
        notifyListeners();
      });
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> verifyOtp(String smsCode) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      if (_verificationId == null) {
        _error = 'No verification code sent. Please request OTP first.';
        _isLoading = false;
        notifyListeners();
        return false;
      }

      final credential = await _authService.verifyOtp(_verificationId!, smsCode);

      if (credential.user != null) {
        final existingUser = await _authService.getUserData(credential.user!.uid);
        if (existingUser == null) {
          _user = UserModel(
            uid: credential.user!.uid,
            phoneNumber: credential.user!.phoneNumber ?? '',
            fullName: '',
            areaCode: '',
          );
          await _authService.createOrUpdateUser(_user!);
        } else {
          _user = existingUser;
        }
        // FCM token will be registered by _onAuthStateChanged listener
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      _error = e.toString();
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  Future<void> updateProfile({
    required String fullName,
    required String areaCode,
    String? preferredLanguage,
  }) async {
    if (_user == null) return;

    _user = _user!.copyWith(
      fullName: fullName,
      areaCode: areaCode,
      preferredLanguage: preferredLanguage,
    );

    await _authService.createOrUpdateUser(_user!);
    notifyListeners();
  }

  Future<void> signOut() async {
    await _authService.signOut();
    _user = null;
    notifyListeners();
  }

  void devBypass() {
    _user = UserModel(
      uid: 'dev-user-123',
      phoneNumber: '+27821234567',
      fullName: 'Test User',
      areaCode: 'SADC',
    );
    _isLoading = false;
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }

  /// Register FCM token with Firestore for push notifications.
  /// Called on every authenticated session via _onAuthStateChanged.
  Future<void> _registerFcmToken() async {
    try {
      final messaging = FirebaseMessaging.instance;
      final settings = await messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
      );
      if (settings.authorizationStatus != AuthorizationStatus.authorized) return;

      final token = await messaging.getToken();
      if (token != null && _user != null) {
        _user = _user!.copyWith(fcmToken: token);
        await _authService.createOrUpdateUser(_user!);
      }
      // Listen for token refreshes
      messaging.onTokenRefresh.listen((newToken) async {
        if (_user != null) {
          _user = _user!.copyWith(fcmToken: newToken);
          await _authService.createOrUpdateUser(_user!);
        }
      });
    } catch (e) {
      debugPrint('FCM token registration failed: $e');
    }
  }
}
