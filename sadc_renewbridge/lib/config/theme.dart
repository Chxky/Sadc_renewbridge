import 'package:flutter/material.dart';

class AppTheme {
  static const Color primaryGreen = Color(0xFF00FF88);
  static const Color primaryBlue = Color(0xFF00E5FF);
  static const Color primaryGold = Color(0xFFFFB300);
  static const Color primaryOrange = Color(0xFFFFD54F);
  static const Color dangerRed = Color(0xFFFF2D55);
  static const Color warningAmber = Color(0xFFFFD54F);
  static const Color surfaceLight = Color(0xFF050B14);
  static const Color surfaceDark = Color(0xFF0A0F1C);
  static const Color textPrimary = Color(0xFFF1F5F9);
  static const Color textSecondary = Color(0xFF94A3B8);
  static const Color cardBackground = Color(0x730A0F1C);
  static const Color cardBorder = Color(0x1AFFFFFF);
  static const Color zimGreen = Color(0xFF009846);
  static const Color zimGold = Color(0xFFFFCC00);
  static const Color zimRed = Color(0xFFCC0000);
  static const Color sadcBlue = Color(0xFF003399);

  static ThemeData get dark => ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        primaryColor: primaryGreen,
        scaffoldBackgroundColor: surfaceLight,
        colorScheme: ColorScheme.dark(
          primary: primaryGreen,
          secondary: primaryBlue,
          tertiary: primaryGold,
          error: dangerRed,
          surface: surfaceDark,
          onPrimary: surfaceLight,
          onSecondary: surfaceLight,
          onSurface: textPrimary,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: Colors.transparent,
          elevation: 0,
          centerTitle: true,
          foregroundColor: Colors.white,
          titleTextStyle: TextStyle(
            fontFamily: 'Outfit',
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: textPrimary,
          ),
        ),
        cardTheme: CardThemeData(
          color: cardBackground,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
            side: const BorderSide(color: cardBorder, width: 1),
          ),
          margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: const Color(0x1A000000),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0x44FFFFFF)),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0x44FFFFFF)),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: primaryGreen, width: 2),
          ),
          contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
          hintStyle: TextStyle(color: Colors.white.withOpacity(0.4)),
          prefixIconColor: primaryGreen,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: primaryGreen,
            foregroundColor: surfaceLight,
            minimumSize: const Size(double.infinity, 52),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
            ),
            textStyle: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
            elevation: 8,
            shadowColor: primaryGreen.withOpacity(0.4),
          ),
        ),
        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: primaryBlue,
          ),
        ),
        bottomNavigationBarTheme: const BottomNavigationBarThemeData(
          backgroundColor: Color(0xFF0A0F1C),
          selectedItemColor: primaryGreen,
          unselectedItemColor: textSecondary,
          type: BottomNavigationBarType.fixed,
          elevation: 0,
          selectedLabelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 12),
          unselectedLabelStyle: TextStyle(fontSize: 11),
        ),
        dropdownMenuTheme: DropdownMenuThemeData(
          inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: const Color(0x1A000000),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0x44FFFFFF)),
            ),
          ),
        ),
        dividerTheme: const DividerThemeData(
          color: Color(0x1AFFFFFF),
          thickness: 1,
        ),
        fontFamily: 'Inter',
      );
}
