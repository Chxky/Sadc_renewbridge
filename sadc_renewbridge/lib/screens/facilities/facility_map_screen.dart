import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import '../../providers/facility_provider.dart';
import '../../models/critical_facility.dart';
import '../../config/theme.dart';
import 'report_status_screen.dart';

class FacilityMapScreen extends StatefulWidget {
  const FacilityMapScreen({super.key});

  @override
  State<FacilityMapScreen> createState() => _FacilityMapScreenState();
}

class _FacilityMapScreenState extends State<FacilityMapScreen> {
  GoogleMapController? _mapController;
  bool _showList = false;
  MarkerId? _selectedMarkerId;

  static const CameraPosition _initialPosition = CameraPosition(
    target: LatLng(-17.8252, 31.0403),
    zoom: 6.0,
  );

  @override
  void initState() {
    super.initState();
    context.read<FacilityProvider>().startListening();
  }

  @override
  void dispose() {
    _mapController?.dispose();
    super.dispose();
  }

  Set<Marker> _buildMarkers(List<CriticalFacility> facilities) {
    return facilities.map((f) {
      final markerId = MarkerId(f.facilityId ?? f.name);
      return Marker(
        markerId: markerId,
        position: LatLng(f.location.latitude, f.location.longitude),
        icon: BitmapDescriptor.defaultMarkerWithHue(_statusToHue(f.backupStatus)),
        infoWindow: InfoWindow(
          title: f.name,
          snippet: '${f.type.toUpperCase()} — ${_getStatusLabel(f.backupStatus)}',
          onTap: () {
            setState(() => _selectedMarkerId = markerId);
            _showFacilityBottomSheet(f);
          },
        ),
        onTap: () {
          setState(() => _selectedMarkerId = markerId);
        },
      );
    }).toSet();
  }

  double _statusToHue(String status) {
    switch (status) {
      case 'grid_up':
        return BitmapDescriptor.hueGreen;
      case 'on_generator':
        return BitmapDescriptor.hueOrange;
      case 'on_battery':
        return BitmapDescriptor.hueAzure;
      case 'critical_fuel_low':
        return BitmapDescriptor.hueRed;
      default:
        return BitmapDescriptor.hueViolet;
    }
  }

  String _getStatusLabel(String status) {
    switch (status) {
      case 'grid_up':
        return 'Grid Up';
      case 'on_generator':
        return 'On Generator';
      case 'on_battery':
        return 'On Battery';
      case 'critical_fuel_low':
        return '⚠ Critical – Fuel Low';
      default:
        return 'Unknown';
    }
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

  void _showFacilityBottomSheet(CriticalFacility facility) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  backgroundColor: _getStatusColor(facility.backupStatus).withOpacity(0.1),
                  radius: 24,
                  child: Icon(
                    Icons.local_hospital_rounded,
                    color: _getStatusColor(facility.backupStatus),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(facility.name,
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      Text('${facility.type.toUpperCase()} — ${_getStatusLabel(facility.backupStatus)}',
                          style: TextStyle(color: Colors.grey[600], fontSize: 13)),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            if (facility.fuelLevel != null || facility.batteryLevel != null)
              Row(
                children: [
                  if (facility.fuelLevel != null)
                    _levelIndicator('Fuel', facility.fuelLevel!, Icons.local_gas_station),
                  if (facility.fuelLevel != null && facility.batteryLevel != null)
                    const SizedBox(width: 16),
                  if (facility.batteryLevel != null)
                    _levelIndicator('Battery', facility.batteryLevel!, Icons.battery_charging_full),
                ],
              ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.pop(ctx);
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ReportStatusScreen(
                        facilityId: facility.facilityId ?? '',
                        facilityName: facility.name,
                      ),
                    ),
                  );
                },
                child: const Text('Report Status'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _levelIndicator(String label, double value, IconData icon) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 16, color: value < 20 ? AppTheme.dangerRed : AppTheme.primaryGreen),
              const SizedBox(width: 4),
              Text('$label: ${value.toInt()}%',
                  style: TextStyle(fontSize: 13, color: Colors.grey[700])),
            ],
          ),
          const SizedBox(height: 4),
          LinearProgressIndicator(
            value: value / 100,
            backgroundColor: Colors.grey[200],
            color: value < 20 ? AppTheme.dangerRed : AppTheme.primaryGreen,
            minHeight: 6,
            borderRadius: BorderRadius.circular(3),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<FacilityProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Critical Infrastructure'),
        actions: [
          IconButton(
            icon: Icon(_showList ? Icons.map_rounded : Icons.list_rounded),
            onPressed: () => setState(() => _showList = !_showList),
            tooltip: _showList ? 'Show Map' : 'Show List',
          ),
          PopupMenuButton<String>(
            icon: const Icon(Icons.filter_list),
            onSelected: (value) {
              provider.setStatusFilter(value == 'all' ? null : value);
            },
            itemBuilder: (_) => [
              const PopupMenuItem(value: 'all', child: Text('All')),
              const PopupMenuItem(value: 'grid_up', child: Text('Grid Up')),
              const PopupMenuItem(value: 'on_generator', child: Text('On Generator')),
              const PopupMenuItem(value: 'on_battery', child: Text('On Battery')),
              const PopupMenuItem(value: 'critical_fuel_low', child: Text('Critical')),
              const PopupMenuItem(value: 'unknown', child: Text('Unknown')),
            ],
          ),
        ],
      ),
      body: provider.isLoading
          ? const Center(child: CircularProgressIndicator())
          : _showList
              ? _buildListView(provider)
              : _buildMapView(provider),
    );
  }

  Widget _buildMapView(FacilityProvider provider) {
    final markers = _buildMarkers(provider.filteredFacilities);

    return Stack(
      children: [
        GoogleMap(
          initialCameraPosition: _initialPosition,
          markers: markers,
          onMapCreated: (controller) => _mapController = controller,
          myLocationEnabled: false,
          compassEnabled: true,
          mapToolbarEnabled: false,
          zoomControlsEnabled: false,
          onCameraIdle: () {},
        ),
        Positioned(
          top: 12,
          left: 12,
          right: 12,
          child: _buildLegend(),
        ),
        Positioned(
          bottom: 16,
          right: 16,
          child: FloatingActionButton.small(
            heroTag: 'zoom_in',
            onPressed: () {
              _mapController?.animateCamera(CameraUpdate.zoomIn());
            },
            child: const Icon(Icons.add),
          ),
        ),
        Positioned(
          bottom: 76,
          right: 16,
          child: FloatingActionButton.small(
            heroTag: 'zoom_out',
            onPressed: () {
              _mapController?.animateCamera(CameraUpdate.zoomOut());
            },
            child: const Icon(Icons.remove),
          ),
        ),
      ],
    );
  }

  Widget _buildListView(FacilityProvider provider) {
    if (provider.filteredFacilities.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.map_outlined, size: 64, color: Colors.grey[300]),
            const SizedBox(height: 16),
            Text('No facilities loaded', style: TextStyle(color: Colors.grey[500])),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.only(bottom: 16),
      itemCount: provider.filteredFacilities.length,
      itemBuilder: (ctx, i) {
        final f = provider.filteredFacilities[i];
        return ListTile(
          leading: CircleAvatar(
            backgroundColor: _getStatusColor(f.backupStatus).withOpacity(0.1),
            child: Icon(Icons.local_hospital_rounded, color: _getStatusColor(f.backupStatus)),
          ),
          title: Text(f.name),
          subtitle: Text('${f.type} — ${_getStatusLabel(f.backupStatus)}'),
          trailing: f.backupStatus == 'critical_fuel_low'
              ? const Text('⚠', style: TextStyle(fontSize: 20))
              : null,
          onTap: () => _showFacilityBottomSheet(f),
        );
      },
    );
  }



  Widget _buildLegend() {
    return Container(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Facility Status Overview',
              style: TextStyle(fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Row(
            children: [
              _legendItem(Colors.green, 'Grid Up'),
              const SizedBox(width: 16),
              _legendItem(Colors.orange, 'Generator'),
              const SizedBox(width: 16),
              _legendItem(Colors.blue, 'Battery'),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              _legendItem(Colors.red, 'Critical'),
              const SizedBox(width: 16),
              _legendItem(Colors.grey, 'Unknown'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _legendItem(Color color, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 4),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}
