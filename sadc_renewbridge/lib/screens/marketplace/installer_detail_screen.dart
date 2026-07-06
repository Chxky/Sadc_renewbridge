import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../models/solar_installer.dart';
import '../../providers/installer_provider.dart';
import '../../config/theme.dart';

class InstallerDetailScreen extends StatelessWidget {
  final SolarInstaller installer;

  const InstallerDetailScreen({super.key, required this.installer});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(installer.companyName),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 40,
                      backgroundColor: AppTheme.primaryGreen.withOpacity(0.1),
                      child: const Icon(
                        Icons.solar_power_rounded,
                        size: 40,
                        color: AppTheme.primaryGreen,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      installer.companyName,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        ...List.generate(5, (i) {
                          return Icon(
                            i < installer.rating.round()
                                ? Icons.star
                                : Icons.star_border,
                            color: AppTheme.primaryOrange,
                            size: 20,
                          );
                        }),
                        const SizedBox(width: 8),
                        Text(
                          installer.rating.toStringAsFixed(1),
                          style: const TextStyle(color: AppTheme.textSecondary),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (installer.verified)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppTheme.primaryGreen.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.verified, size: 16, color: AppTheme.primaryGreen),
                            SizedBox(width: 4),
                            Text(
                              'Verified',
                              style: TextStyle(
                                color: AppTheme.primaryGreen,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            if (installer.description != null) ...[
              const Text(
                'About',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 8),
              Text(installer.description!, style: const TextStyle(fontSize: 14)),
              const SizedBox(height: 16),
            ],
            const Text(
              'Services',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: installer.services.map((service) {
                return Chip(
                  label: Text(service),
                  backgroundColor: AppTheme.primaryGreen.withOpacity(0.1),
                  side: BorderSide.none,
                );
              }).toList(),
            ),
            const SizedBox(height: 16),
            const Text(
              'Service Areas',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: installer.serviceAreas.map((area) {
                return Chip(
                  avatar: const Icon(Icons.location_on, size: 16),
                  label: Text(area),
                  side: BorderSide(color: Colors.grey[300]!),
                );
              }).toList(),
            ),
            const SizedBox(height: 16),
            const Text(
              'Payments Accepted',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                ...installer.acceptedCurrencies.map((currency) => Chip(
                  label: Text(currency, style: const TextStyle(fontWeight: FontWeight.bold)),
                  backgroundColor: AppTheme.primaryOrange.withOpacity(0.1),
                  side: BorderSide.none,
                )),
                ...installer.paymentGateways.map((gateway) => Chip(
                  avatar: const Icon(Icons.account_balance_wallet, size: 16),
                  label: Text(gateway),
                  side: BorderSide(color: Colors.grey[300]!),
                )),
              ],
            ),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _makePhoneCall(installer.phone),
                    icon: const Icon(Icons.phone),
                    label: const Text('Call'),
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size(0, 48),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () => _sendWhatsApp(installer.phone),
                    icon: const Icon(Icons.chat),
                    label: const Text('WhatsApp'),
                    style: ElevatedButton.styleFrom(
                      minimumSize: const Size(0, 48),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () => _requestQuote(context),
                icon: const Icon(Icons.request_quote),
                label: const Text('Request Quote'),
                style: OutlinedButton.styleFrom(
                  minimumSize: const Size(0, 48),
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () => _showPaymentSheet(context),
                icon: const Icon(Icons.payment),
                label: const Text('Secure Cross-Border Payment'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryOrange,
                  foregroundColor: Colors.white,
                  minimumSize: const Size(0, 48),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _makePhoneCall(String phone) async {
    final uri = Uri.parse('tel:$phone');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  Future<void> _sendWhatsApp(String phone) async {
    final cleanPhone = phone.replaceAll(RegExp(r'[^0-9]'), '');
    final uri = Uri.parse('https://wa.me/$cleanPhone');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  void _requestQuote(BuildContext context) {
    context.read<InstallerProvider>().requestQuote(installer.installerId!);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Quote request sent! The installer will contact you.'),
        backgroundColor: AppTheme.primaryGreen,
      ),
    );
  }

  void _showPaymentSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('SADC Regional Payments', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text('Pay this installer securely using your local mobile money or bank.'),
            const SizedBox(height: 24),
            ...installer.paymentGateways.map((gateway) => ListTile(
              leading: const Icon(Icons.account_balance_wallet, color: AppTheme.primaryGreen),
              title: Text('Pay with $gateway'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Redirecting to $gateway secure gateway...'),
                    backgroundColor: AppTheme.primaryBlue,
                  ),
                );
              },
            )),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }
}
