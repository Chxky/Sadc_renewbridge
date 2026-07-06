import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/facility_provider.dart';
import '../../config/theme.dart';
import '../../config/constants.dart';

class ReportStatusScreen extends StatefulWidget {
  final String facilityId;
  final String facilityName;

  const ReportStatusScreen({
    super.key,
    required this.facilityId,
    required this.facilityName,
  });

  @override
  State<ReportStatusScreen> createState() => _ReportStatusScreenState();
}

class _ReportStatusScreenState extends State<ReportStatusScreen> {
  String _selectedStatus = 'grid_up';
  final _fuelController = TextEditingController();
  final _batteryController = TextEditingController();
  bool _isSubmitting = false;

  @override
  void dispose() {
    _fuelController.dispose();
    _batteryController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() => _isSubmitting = true);

    try {
      await context.read<FacilityProvider>().reportStatus(
        widget.facilityId,
        _selectedStatus,
        fuelLevel: _fuelController.text.isNotEmpty
            ? double.tryParse(_fuelController.text)
            : null,
        batteryLevel: _batteryController.text.isNotEmpty
            ? double.tryParse(_batteryController.text)
            : null,
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Status reported successfully'),
          backgroundColor: AppTheme.primaryGreen,
        ),
      );
      Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error: $e'),
          backgroundColor: AppTheme.dangerRed,
        ),
      );
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Report: ${widget.facilityName}'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Current Backup Power Status',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            ...AppConstants.backupStatuses.map((status) {
              return RadioListTile<String>(
                value: status,
                groupValue: _selectedStatus,
                onChanged: (v) => setState(() => _selectedStatus = v ?? 'unknown'),
                title: Text(AppConstants.backupStatusLabels[status] ?? status),
                activeColor: _getStatusColor(status),
              );
            }),
            const Divider(height: 32),
            const Text(
              'Optional Details',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _fuelController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Fuel Level (%)',
                hintText: 'e.g. 75',
                prefixIcon: Icon(Icons.local_gas_station),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _batteryController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Battery Level (%)',
                hintText: 'e.g. 80',
                prefixIcon: Icon(Icons.battery_charging_full),
              ),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _isSubmitting ? null : _submit,
                child: _isSubmitting
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Text('Submit Report'),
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
