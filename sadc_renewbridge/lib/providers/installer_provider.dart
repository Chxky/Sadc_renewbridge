import 'package:flutter/foundation.dart';
import '../models/solar_installer.dart';
import '../services/firestore_service.dart';
import '../services/auth_service.dart';

class InstallerProvider extends ChangeNotifier {
  final FirestoreService _firestoreService = FirestoreService();
  List<SolarInstaller> _installers = [];
  bool _isLoading = false;
  String? _error;
  String _searchQuery = '';

  List<SolarInstaller> get installers => _installers;
  bool get isLoading => _isLoading;
  String? get error => _error;

  List<SolarInstaller> get verifiedInstallers =>
      _installers.where((i) => i.verified).toList();

  List<SolarInstaller> get filteredInstallers {
    if (_searchQuery.isEmpty) return _installers;
    final query = _searchQuery.toLowerCase();
    return _installers.where((i) {
      return i.companyName.toLowerCase().contains(query) ||
          i.services.any((s) => s.toLowerCase().contains(query)) ||
          i.serviceAreas.any((a) => a.toLowerCase().contains(query));
    }).toList();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void startListening() {
    _isLoading = true;
    notifyListeners();

    _firestoreService.getInstallersStream().listen((installers) {
      _installers = installers;
      _isLoading = false;
      notifyListeners();
    }, onError: (err) {
      _error = err.toString();
      _isLoading = false;
      notifyListeners();
    });
  }

  Future<void> requestQuote(String installerId) async {
    final user = AuthService().currentUser;
    await _firestoreService.requestSolarQuote(
      installerId,
      user?.displayName ?? '',
      user?.phoneNumber ?? '',
      '',
    );
  }

  List<SolarInstaller> searchByService(String service) {
    return _installers
        .where((i) => i.services.any((s) => s.toLowerCase().contains(service.toLowerCase())))
        .toList();
  }
}
