import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/user_model.dart';
import '../config/constants.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  User? get currentUser => _auth.currentUser;

  Future<void> sendOtp(String phoneNumber, void Function(String) onCodeSent) async {
    await _auth.verifyPhoneNumber(
      phoneNumber: phoneNumber,
      timeout: const Duration(seconds: 60),
      verificationCompleted: (credential) async {
        await _auth.signInWithCredential(credential);
      },
      verificationFailed: (error) {
        throw FirebaseAuthException(
          code: 'verification-failed',
          message: error.message ?? 'OTP verification failed',
        );
      },
      codeSent: (verificationId, forceResendingToken) {
        onCodeSent(verificationId);
      },
      codeAutoRetrievalTimeout: (verificationId) {},
    );
  }

  Future<UserCredential> verifyOtp(String verificationId, String smsCode) async {
    final credential = PhoneAuthProvider.credential(
      verificationId: verificationId,
      smsCode: smsCode,
    );
    return await _auth.signInWithCredential(credential);
  }

  Future<void> createOrUpdateUser(UserModel user) async {
    await _firestore.collection(AppConstants.firestoreUsers).doc(user.uid).set(
          user.toMap(),
          SetOptions(merge: true),
        );
  }

  Future<UserModel?> getUserData(String uid) async {
    final doc = await _firestore.collection(AppConstants.firestoreUsers).doc(uid).get();
    if (doc.exists) {
      return UserModel.fromMap(doc.data()!, doc.id);
    }
    return null;
  }

  Future<void> updateUserProfile(String uid, Map<String, dynamic> data) async {
    await _firestore.collection(AppConstants.firestoreUsers).doc(uid).update(data);
  }

  Future<void> signOut() async {
    await _auth.signOut();
  }

  Future<bool> checkIsAdmin(String uid) async {
    try {
      final doc = await _firestore.collection(AppConstants.firestoreUsers).doc(uid).get();
      if (doc.exists) {
        final role = doc.data()?['role'] as String?;
        return role == 'admin';
      }
    } catch (_) {}
    return false;
  }
}
