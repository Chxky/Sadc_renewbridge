import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:pinput/pinput.dart';
import '../../providers/auth_provider.dart';
import '../../config/theme.dart';
import '../../widgets/glass_card.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  final _phoneController = TextEditingController(text: '+27');
  final _formKey = GlobalKey<FormState>();
  bool _showOtpInput = false;
  late AnimationController _animController;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 20),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _animController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _sendOtp() {
    if (!_formKey.currentState!.validate()) return;
    context.read<AuthProvider>().sendOtp(_phoneController.text.trim());
    setState(() => _showOtpInput = true);
  }

  void _verifyOtp(String code) {
    context.read<AuthProvider>().verifyOtp(code);
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      body: Stack(
        children: [
          AnimatedBuilder(
            animation: _animController,
            builder: (context, _) {
              return Container(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment(-1 + (_animController.value * 2), -1),
                    end: Alignment(1 - (_animController.value * 2), 1),
                    colors: const [
                      Color(0xFF050B14),
                      Color(0xFF0A192F),
                      Color(0xFF020C1B),
                      Color(0xFF001A0E),
                    ],
                  ),
                ),
              );
            },
          ),
          SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: GlassCard(
                  padding: const EdgeInsets.all(32),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(
                              colors: [AppTheme.primaryGreen, AppTheme.primaryBlue],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                            borderRadius: BorderRadius.circular(24),
                            boxShadow: [
                              BoxShadow(
                                color: AppTheme.primaryGreen.withOpacity(0.3),
                                blurRadius: 24,
                                spreadRadius: 2,
                              ),
                            ],
                          ),
                          child: const Icon(Icons.bolt_rounded, color: Color(0xFF050B14), size: 44),
                        ),
                        const SizedBox(height: 20),
                        ShaderMask(
                          shaderCallback: (bounds) => const LinearGradient(
                            colors: [AppTheme.primaryGreen, AppTheme.primaryBlue, AppTheme.primaryGold],
                          ).createShader(bounds),
                          child: const Text(
                            'SADC RenewBridge',
                            style: TextStyle(
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                              color: Colors.white,
                              letterSpacing: 1,
                            ),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                          decoration: BoxDecoration(
                            color: AppTheme.primaryGold.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: AppTheme.primaryGold.withOpacity(0.2)),
                          ),
                          child: const Text(
                            'Regional Energy Resilience Platform',
                            style: TextStyle(fontSize: 13, color: AppTheme.primaryGold, fontWeight: FontWeight.w500),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Zimbabwe Digital Trust Ecosystem',
                          style: TextStyle(fontSize: 11, color: Colors.grey[600], letterSpacing: 2),
                        ),
                        const SizedBox(height: 40),
                        if (!_showOtpInput) ...[
                          const Text(
                            'Phone Number',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppTheme.textPrimary),
                          ),
                          const SizedBox(height: 8),
                          TextFormField(
                            controller: _phoneController,
                            keyboardType: TextInputType.phone,
                            style: const TextStyle(color: Colors.white),
                            decoration: const InputDecoration(
                              hintText: '+27 82 123 4567',
                              prefixIcon: Icon(Icons.phone_android),
                            ),
                            validator: (v) {
                              if (v == null || v.length < 10) return 'Enter a valid phone number';
                              return null;
                            },
                          ),
                          const SizedBox(height: 24),
                          SizedBox(
                            width: double.infinity,
                            height: 52,
                            child: ElevatedButton(
                              onPressed: auth.isLoading ? null : _sendOtp,
                              child: auth.isLoading
                                  ? const SizedBox(height: 22, width: 22, child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFF050B14)))
                                  : const Text('Send Secure OTP'),
                            ),
                          ),
                        ],
                        if (_showOtpInput) ...[
                          const Text(
                            'Verification Code',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppTheme.textPrimary),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            'Enter the code sent to ${_phoneController.text}',
                            style: const TextStyle(fontSize: 13, color: AppTheme.textSecondary),
                          ),
                          const SizedBox(height: 20),
                          Pinput(
                            length: 6,
                            onCompleted: _verifyOtp,
                            pinAnimationType: PinAnimationType.fade,
                            hapticFeedbackType: HapticFeedbackType.lightImpact,
                            mainAxisAlignment: MainAxisAlignment.center,
                            defaultPinTheme: PinTheme(
                              width: 50, height: 55,
                              textStyle: const TextStyle(fontSize: 22, color: Colors.white, fontWeight: FontWeight.w700),
                              decoration: BoxDecoration(
                                color: const Color(0x1A000000),
                                border: Border.all(color: const Color(0x44FFFFFF)),
                                borderRadius: BorderRadius.circular(14),
                              ),
                            ),
                            focusedPinTheme: PinTheme(
                              width: 50, height: 55,
                              textStyle: const TextStyle(fontSize: 22, color: Colors.white, fontWeight: FontWeight.w700),
                              decoration: BoxDecoration(
                                color: const Color(0x1A000000),
                                border: Border.all(color: AppTheme.primaryGreen, width: 2),
                                borderRadius: BorderRadius.circular(14),
                              ),
                            ),
                          ),
                          const SizedBox(height: 16),
                          TextButton(
                            onPressed: () {
                              setState(() => _showOtpInput = false);
                              _sendOtp();
                            },
                            child: const Text('Resend Code'),
                          ),
                        ],
                        if (auth.error != null) ...[
                          const SizedBox(height: 16),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AppTheme.dangerRed.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: AppTheme.dangerRed.withOpacity(0.3)),
                            ),
                            child: Row(
                              children: [
                                const Icon(Icons.error_outline, color: AppTheme.dangerRed, size: 18),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Text(auth.error!, style: const TextStyle(color: AppTheme.dangerRed, fontSize: 13)),
                                ),
                              ],
                            ),
                          ),
                        ],
                        const SizedBox(height: 20),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: const Color(0x0AFFFFFF),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: const Color(0x0AFFFFFF)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.phone_rounded, size: 16, color: AppTheme.textSecondary),
                              const SizedBox(width: 8),
                              Text('Dial *123# for USSD access', style: TextStyle(fontSize: 12, color: Colors.grey[500])),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        Center(
                          child: TextButton(
                            onPressed: () => context.read<AuthProvider>().devBypass(),
                            style: TextButton.styleFrom(foregroundColor: AppTheme.textSecondary),
                            child: const Text('Developer Preview', style: TextStyle(fontSize: 12)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
