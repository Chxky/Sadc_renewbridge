import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/facility_provider.dart';
import '../../config/theme.dart';
import '../facilities/report_status_screen.dart';

class FieldOfficerDashboard extends StatefulWidget {
  const FieldOfficerDashboard({super.key});

  @override
  State<FieldOfficerDashboard> createState() => _FieldOfficerDashboardState();
}

class _FieldOfficerDashboardState extends State<FieldOfficerDashboard> {
  int _selectedIndex = 0;

  @override
  void initState() {
    super.initState();
    context.read<FacilityProvider>().startListening();
  }

  @override
  Widget build(BuildContext context) {
    final facilityProvider = context.watch<FacilityProvider>();
    final criticalCount = facilityProvider.criticalFacilities.length;

    final screens = [
      _buildHome(context, facilityProvider, criticalCount),
      _buildFacilityList(context, facilityProvider),
      _buildReports(context),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('Field Officer'),
        actions: [
          if (criticalCount > 0)
            Container(
              margin: const EdgeInsets.only(right: 8),
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: AppTheme.dangerRed,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                '$criticalCount CRITICAL',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
        ],
      ),
      body: screens[_selectedIndex],
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _selectedIndex,
        onTap: (i) => setState(() => _selectedIndex = i),
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.dashboard_rounded),
            label: 'Dashboard',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.list_rounded),
            label: 'Facilities',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.history_rounded),
            label: 'Reports',
          ),
        ],
      ),
    );
  }

  Widget _buildHome(
    BuildContext context,
    FacilityProvider provider,
    int criticalCount,
  ) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Good ${DateTime.now().hour < 12 ? "Morning" : "Afternoon"}, Officer',
            style: const TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: AppTheme.textPrimary,
            ),
          ),
          const SizedBox(height: 24),
          Row(
            children: [
              Expanded(
                child: _statCard(
                  'Total Facilities',
                  '${provider.facilities.length}',
                  Icons.business_rounded,
                  AppTheme.primaryBlue,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _statCard(
                  'Critical',
                  '$criticalCount',
                  Icons.warning_rounded,
                  AppTheme.dangerRed,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _statCard(
                  'Grid Up',
                  '${provider.gridUpFacilities.length}',
                  Icons.check_circle_rounded,
                  AppTheme.primaryGreen,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _statCard(
                  'On Generator',
                  '${provider.facilities.where((f) => f.backupStatus == "on_generator").length}',
                  Icons.local_gas_station,
                  AppTheme.primaryOrange,
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          const Text(
            'Recent Activity',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 12),
          if (provider.facilities.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Center(
                  child: Text(
                    'No facilities loaded yet',
                    style: TextStyle(color: Colors.grey[500]),
                  ),
                ),
              ),
            )
          else
            ...provider.facilities.take(5).map((f) => ListTile(
                  leading: CircleAvatar(
                    backgroundColor:
                        _getStatusColor(f.backupStatus).withOpacity(0.1),
                    child: Icon(
                      Icons.circle,
                      color: _getStatusColor(f.backupStatus),
                      size: 16,
                    ),
                  ),
                  title: Text(f.name),
                  subtitle: Text(f.backupStatus.replaceAll('_', ' ')),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ReportStatusScreen(
                        facilityId: f.facilityId ?? '',
                        facilityName: f.name,
                      ),
                    ),
                  ),
                )),
        ],
      ),
    );
  }

  Widget _buildFacilityList(
    BuildContext context,
    FacilityProvider provider,
  ) {
    return ListView.builder(
      padding: const EdgeInsets.all(8),
      itemCount: provider.facilities.length,
      itemBuilder: (ctx, i) {
        final f = provider.facilities[i];
        return Card(
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: _getStatusColor(f.backupStatus).withOpacity(0.1),
              child: Icon(
                Icons.local_hospital_rounded,
                color: _getStatusColor(f.backupStatus),
              ),
            ),
            title: Text(f.name),
            subtitle: Text('${f.type} • ${f.backupStatus.replaceAll("_", " ")}'),
            trailing: ElevatedButton(
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => ReportStatusScreen(
                    facilityId: f.facilityId ?? '',
                    facilityName: f.name,
                  ),
                ),
              ),
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(80, 36),
                padding: const EdgeInsets.symmetric(horizontal: 12),
              ),
              child: const Text('Report', style: TextStyle(fontSize: 13)),
            ),
          ),
        );
      },
    );
  }

  Widget _buildReports(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.history, size: 64, color: Colors.grey[300]),
          const SizedBox(height: 16),
          Text(
            'Your recent reports will appear here',
            style: TextStyle(color: Colors.grey[500]),
          ),
          const SizedBox(height: 24),
          ElevatedButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.download_rounded),
            label: const Text('Download Report History'),
          ),
        ],
      ),
    );
  }

  Widget _statCard(
    String title,
    String value,
    IconData icon,
    Color color,
  ) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: color, size: 20),
                const Spacer(),
                Text(
                  value,
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    color: color,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              title,
              style: const TextStyle(
                color: AppTheme.textSecondary,
                fontSize: 13,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'grid_up':
        return AppTheme.primaryGreen;
      case 'on_generator':
        return AppTheme.primaryOrange;
      case 'on_battery':
        return AppTheme.primaryBlue;
      case 'critical_fuel_low':
        return AppTheme.dangerRed;
      default:
        return Colors.grey;
    }
  }
}
