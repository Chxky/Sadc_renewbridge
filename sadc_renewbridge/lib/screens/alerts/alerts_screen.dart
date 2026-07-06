import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../models/alert_model.dart';
import '../../services/firestore_service.dart';
import '../../config/theme.dart';

class AlertsScreen extends StatefulWidget {
  const AlertsScreen({super.key});

  @override
  State<AlertsScreen> createState() => _AlertsScreenState();
}

class _AlertsScreenState extends State<AlertsScreen> {
  final FirestoreService _firestoreService = FirestoreService();
  List<AlertModel> _alerts = [];
  bool _isLoading = true;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final userId = context.read<AuthProvider>().user?.uid;
    if (userId != null) {
      _firestoreService.getAlertsStream(userId).listen((alerts) {
        if (mounted) {
          setState(() {
            _alerts = alerts;
            _isLoading = false;
          });
        }
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Alerts & Notifications'),
        actions: [
          if (_alerts.any((a) => !a.read))
            TextButton(
              onPressed: () async {
                final userId = context.read<AuthProvider>().user?.uid;
                if (userId != null) {
                  await _firestoreService.markAllAlertsRead(userId);
                }
              },
              child: const Text(
                'Mark All Read',
                style: TextStyle(color: Colors.white),
              ),
            ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _alerts.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.notifications_off_rounded,
                          size: 64, color: Colors.grey[300]),
                      const SizedBox(height: 16),
                      Text(
                        'No alerts yet',
                        style: TextStyle(fontSize: 16, color: Colors.grey[500]),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Alerts will appear here when\nyour area has schedule changes',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 13, color: Colors.grey[400]),
                      ),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.only(top: 8),
                  itemCount: _alerts.length,
                  itemBuilder: (ctx, i) {
                    final alert = _alerts[i];
                    return Dismissible(
                      key: Key(alert.alertId ?? i.toString()),
                      direction: DismissDirection.endToStart,
                      background: Container(
                        alignment: Alignment.centerRight,
                        padding: const EdgeInsets.only(right: 20),
                        color: AppTheme.dangerRed,
                        child: const Icon(Icons.delete, color: Colors.white),
                      ),
                      onDismissed: (_) {},
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: _getAlertColor(alert.type).withOpacity(0.1),
                          child: Icon(
                            _getAlertIcon(alert.type),
                            color: _getAlertColor(alert.type),
                          ),
                        ),
                        title: Text(
                          alert.message,
                          style: TextStyle(
                            fontWeight: alert.read ? FontWeight.normal : FontWeight.w600,
                          ),
                        ),
                        subtitle: Text(
                          _formatTime(alert.createdAt),
                          style: const TextStyle(fontSize: 12),
                        ),
                        trailing: alert.read
                            ? null
                            : Container(
                                width: 10,
                                height: 10,
                                decoration: const BoxDecoration(
                                  color: AppTheme.primaryGreen,
                                  shape: BoxShape.circle,
                                ),
                              ),
                        onTap: () {
                          if (!alert.read && alert.alertId != null) {
                            _firestoreService.markAlertRead(alert.alertId!);
                          }
                        },
                      ),
                    );
                  },
                ),
    );
  }

  Color _getAlertColor(String type) {
    switch (type) {
      case 'critical_facility':
        return AppTheme.dangerRed;
      case 'loadshedding_reminder':
        return AppTheme.primaryOrange;
      case 'marketplace_quote':
        return AppTheme.primaryGreen;
      default:
        return AppTheme.primaryBlue;
    }
  }

  IconData _getAlertIcon(String type) {
    switch (type) {
      case 'critical_facility':
        return Icons.warning_rounded;
      case 'loadshedding_reminder':
        return Icons.power_settings_new_rounded;
      case 'marketplace_quote':
        return Icons.request_quote;
      default:
        return Icons.notifications_rounded;
    }
  }

  String _formatTime(DateTime time) {
    final diff = DateTime.now().difference(time);
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    return '${diff.inDays}d ago';
  }
}
