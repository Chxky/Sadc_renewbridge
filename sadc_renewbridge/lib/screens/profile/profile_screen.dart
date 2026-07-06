import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../services/firestore_service.dart';
import '../../config/theme.dart';
import '../../config/constants.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _nameController = TextEditingController();
  final _areaController = TextEditingController();
  String _selectedLanguage = 'en';
  Map<String, dynamic>? _stats;
  bool _isEditing = false;

  @override
  void initState() {
    super.initState();
    final user = context.read<AuthProvider>().user;
    _nameController.text = user?.fullName ?? '';
    _areaController.text = user?.areaCode ?? '';
    _selectedLanguage = user?.preferredLanguage ?? 'en';
    _loadStats();
  }

  Future<void> _loadStats() async {
    final stats = await FirestoreService().getDashboardStats();
    if (mounted) setState(() => _stats = stats);
  }

  Future<void> _saveProfile() async {
    await context.read<AuthProvider>().updateProfile(
      fullName: _nameController.text.trim(),
      areaCode: _areaController.text.trim(),
      preferredLanguage: _selectedLanguage,
    );
    setState(() => _isEditing = false);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Profile updated'),
        backgroundColor: AppTheme.primaryGreen,
      ),
    );
  }

  @override
  void dispose() {
    _nameController.dispose();
    _areaController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
        actions: [
          IconButton(
            icon: Icon(_isEditing ? Icons.close : Icons.edit),
            onPressed: () => setState(() => _isEditing = !_isEditing),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            CircleAvatar(
              radius: 40,
              backgroundColor: AppTheme.primaryGreen.withOpacity(0.1),
              child: Text(
                (user?.fullName.isNotEmpty == true
                        ? user!.fullName[0]
                        : user?.phoneNumber[0] ?? '?')
                    .toUpperCase(),
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                  color: AppTheme.primaryGreen,
                ),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              user?.fullName.isNotEmpty == true
                  ? user!.fullName
                  : 'Set your name',
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            Text(
              user?.phoneNumber ?? '',
              style: const TextStyle(color: AppTheme.textSecondary),
            ),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              decoration: BoxDecoration(
                color: _getRoleColor(user?.role ?? 'citizen').withOpacity(0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                (user?.role ?? 'citizen').replaceAll('_', ' ').toUpperCase(),
                style: TextStyle(
                  color: _getRoleColor(user?.role ?? 'citizen'),
                  fontWeight: FontWeight.w600,
                  fontSize: 12,
                ),
              ),
            ),
            const SizedBox(height: 24),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Personal Information',
                      style:
                          TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: _nameController,
                      enabled: _isEditing,
                      decoration: const InputDecoration(
                        labelText: 'Full Name',
                        prefixIcon: Icon(Icons.person),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _areaController,
                      enabled: _isEditing,
                      decoration: const InputDecoration(
                        labelText: 'Area Code',
                        hintText: 'e.g. Harare-Avondale',
                        prefixIcon: Icon(Icons.location_on),
                      ),
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      initialValue: _selectedLanguage,
                      decoration: const InputDecoration(
                        labelText: 'Preferred Language',
                        prefixIcon: Icon(Icons.language),
                      ),
                      items: AppConstants.supportedLanguages.map((code) {
                        return DropdownMenuItem(
                          value: code,
                          child: Text(AppConstants.languageNames[code] ?? code),
                        );
                      }).toList(),
                      onChanged: _isEditing ? (v) => setState(() => _selectedLanguage = v ?? 'en') : null,
                    ),
                    if (_isEditing) ...[
                      const SizedBox(height: 16),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _saveProfile,
                          child: const Text('Save Profile'),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'App Info',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 12),
                    _infoRow('Version', AppConstants.appVersion),
                    _infoRow('USSD Code', AppConstants.ussdCode),
                    if (_stats != null) ...[
                      const Divider(),
                      _infoRow('Total Facilities', '${_stats!['totalFacilities']}'),
                      _infoRow('Installers', '${_stats!['totalInstallers']}'),
                    ],
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              color: AppTheme.primaryGreen.withOpacity(0.1),
              shape: RoundedRectangleBorder(
                side: const BorderSide(color: AppTheme.primaryGreen),
                borderRadius: BorderRadius.circular(12),
              ),
              child: ListTile(
                leading: const Icon(Icons.eco_rounded, color: AppTheme.primaryGreen, size: 32),
                title: const Text('GreenCred Incentives', style: TextStyle(fontWeight: FontWeight.bold, color: AppTheme.primaryGreen)),
                subtitle: const Text('Earn rewards for clean energy! Register on the GreenCred MVP.'),
                trailing: const Icon(Icons.arrow_forward_ios_rounded, color: AppTheme.primaryGreen),
                onTap: () {
                  showDialog(
                    context: context,
                    builder: (context) => AlertDialog(
                      title: const Row(
                        children: [
                          Icon(Icons.eco, color: AppTheme.primaryGreen),
                          SizedBox(width: 8),
                          Text('GreenCred MVP'),
                        ],
                      ),
                      content: const Text('GreenCred is the national clean energy incentive platform for Zimbabwe. Please visit the GreenCred dashboard in your browser to register and manage household energy credits.'),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Close', style: TextStyle(color: AppTheme.primaryGreen)),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () => auth.signOut(),
                icon: const Icon(Icons.logout, color: AppTheme.dangerRed),
                label: const Text(
                  'Sign Out',
                  style: TextStyle(color: AppTheme.dangerRed),
                ),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: AppTheme.dangerRed),
                  minimumSize: const Size(0, 48),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _infoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppTheme.textSecondary)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }

  Color _getRoleColor(String role) {
    switch (role) {
      case 'admin':
        return AppTheme.primaryOrange;
      case 'field_officer':
        return AppTheme.primaryBlue;
      default:
        return AppTheme.primaryGreen;
    }
  }
}
