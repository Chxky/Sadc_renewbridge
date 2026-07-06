class SolarInstaller {
  final String? installerId;
  final String companyName;
  final List<String> services;
  final String phone;
  final String? email;
  final String? website;
  final double rating;
  final bool verified;
  final List<String> serviceAreas;
  final String? description;
  final String? logoUrl;
  final int quoteRequests;
  final List<String> acceptedCurrencies;
  final List<String> paymentGateways;

  SolarInstaller({
    this.installerId,
    required this.companyName,
    required this.services,
    required this.phone,
    this.email,
    this.website,
    this.rating = 0.0,
    this.verified = false,
    required this.serviceAreas,
    this.description,
    this.logoUrl,
    this.quoteRequests = 0,
    this.acceptedCurrencies = const ['ZWG', 'USD'],
    this.paymentGateways = const ['EcoCash'],
  });

  Map<String, dynamic> toMap() => {
        'companyName': companyName,
        'services': services,
        'phone': phone,
        'email': email,
        'website': website,
        'rating': rating,
        'verified': verified,
        'serviceAreas': serviceAreas,
        'description': description,
        'logoUrl': logoUrl,
        'quoteRequests': quoteRequests,
        'acceptedCurrencies': acceptedCurrencies,
        'paymentGateways': paymentGateways,
      };

  factory SolarInstaller.fromMap(Map<String, dynamic> map, String id) =>
      SolarInstaller(
        installerId: id,
        companyName: map['companyName'] ?? '',
        services: List<String>.from(map['services'] ?? []),
        phone: map['phone'] ?? '',
        email: map['email'],
        website: map['website'],
        rating: (map['rating'] ?? 0.0).toDouble(),
        verified: map['verified'] ?? false,
        serviceAreas: List<String>.from(map['serviceAreas'] ?? []),
        description: map['description'],
        logoUrl: map['logoUrl'],
        quoteRequests: map['quoteRequests'] ?? 0,
        acceptedCurrencies: List<String>.from(map['acceptedCurrencies'] ?? ['ZWG', 'USD']),
        paymentGateways: List<String>.from(map['paymentGateways'] ?? ['EcoCash']),
      );
}
