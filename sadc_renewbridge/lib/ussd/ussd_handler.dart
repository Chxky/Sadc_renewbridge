import 'dart:convert';
import 'package:http/http.dart' as http;

class UssdHandler {
  static const String _baseUrl = 'YOUR_CLOUD_FUNCTION_URL';

  static Future<String> handleUssdRequest({
    required String sessionId,
    required String phoneNumber,
    required String text,
    required String serviceCode,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/ussd/handle'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'sessionId': sessionId,
          'phoneNumber': phoneNumber,
          'text': text,
          'serviceCode': serviceCode,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['response'] ?? 'END An error occurred. Please try again.';
      }
    } catch (e) {
      return 'END Network error. Please try again later.';
    }

    return 'END Service unavailable. Please try again.';
  }

  static String buildUssdMenu(String currentText) {
    if (currentText.isEmpty) {
      return 'CON SADC RenewBridge\n'
          '1. Load-Shedding\n'
          '2. Solar Installers\n'
          '3. Report Facility Status\n'
          '4. My Alerts\n'
          '0. Help';
    }

    final parts = currentText.split('*');
    final option = parts[0];

    switch (option) {
      case '1':
        if (parts.length == 1) {
          return 'CON Enter your area code:\n'
              'e.g. Harare-Avondale';
        }
        if (parts.length == 2) {
          return 'END Your load-shedding schedule for ${parts[1]} will be sent via SMS shortly.';
        }

      case '2':
        if (parts.length == 1) {
          return 'CON Select service:\n'
              '1. Solar Installation\n'
              '2. Battery Supply\n'
              '3. Maintenance\n'
              '4. All Installers';
        }
        if (parts.length == 2) {
          return 'END A list of verified solar installers will be sent via SMS.';
        }

      case '3':
        if (parts.length == 1) {
          return 'CON Enter facility code:';
        }
        if (parts.length == 2) {
          return 'CON Select status:\n'
              '1. Grid Up\n'
              '2. On Generator\n'
              '3. On Battery\n'
              '4. Critical - Fuel Low';
        }
        if (parts.length == 3) {
          return 'END Status updated. Thank you for your report.';
        }

      case '4':
        return 'END You have 0 new alerts.\n'
            'Alerts will appear when schedules change or facilities become critical.';

      case '0':
        return 'END SADC RenewBridge Help\n'
            'Dial *123# to access:\n'
            '- Load-shedding schedules\n'
            '- Solar installer directory\n'
            '- Report facility status\n'
            '- View alerts\n\n'
            'Visit our website for more info.';

      default:
        return 'END Invalid option. Please try again.';
    }

    return 'END Thank you for using SADC RenewBridge.';
  }
}
