import { NextResponse } from 'next/server';

// Mock Tamil Nadu Government E-Challan Database
const MOCK_CHALLAN_DATABASE = [
  {
    challanNumber: 'TN202400123456',
    vehicleNumber: 'TN01AB1234',
    licenseNumber: 'DL1234567890123',
    violationDate: '2024-01-15T09:30:00Z',
    violationLocation: 'Anna Nagar, Chennai - Near Metro Station',
    violationType: 'SIGNAL JUMPING',
    section: '119 MV Act',
    fineAmount: 500,
    status: 'PENDING',
    dueDate: '2024-02-15T23:59:59Z',
    policeStation: 'Anna Nagar Traffic Police Station',
    officerName: 'R. Kumar',
    officerBadge: 'TN-TS-45632',
    evidence: [
      'https://echallan.tn.gov.in/evidence/tn202400123456_1.jpg',
      'https://echallan.tn.gov.in/evidence/tn202400123456_2.jpg'
    ],
    governmentAuthority: 'Government of Tamil Nadu - Transport Department',
    paymentGateway: 'TN-TREASURY-2.0',
    referenceNumber: 'TN-TREAS-2024-123456',
    issuedDate: '2024-01-15T10:15:00Z',
    noticeNumber: 'NOTICE-2024-001234'
  },
  {
    challanNumber: 'TN202400789012',
    vehicleNumber: 'TN02CD5678',
    licenseNumber: 'TN9876543210987',
    violationDate: '2024-02-20T14:45:00Z',
    violationLocation: 'Trichy - Main Guard Gate Area',
    violationType: 'NO HELMET',
    section: '129 MV Act',
    fineAmount: 1000,
    status: 'PENDING',
    dueDate: '2024-03-20T23:59:59Z',
    policeStation: 'Srirangam Traffic Police Station',
    officerName: 'M. Rajesh',
    officerBadge: 'TN-TS-78901',
    evidence: [
      'https://echallan.tn.gov.in/evidence/tn202400789012_1.jpg'
    ],
    governmentAuthority: 'Government of Tamil Nadu - Transport Department',
    paymentGateway: 'TN-TREASURY-2.0',
    referenceNumber: 'TN-TREAS-2024-789012',
    issuedDate: '2024-02-20T15:30:00Z',
    noticeNumber: 'NOTICE-2024-007890'
  },
  {
    challanNumber: 'TN202400345678',
    vehicleNumber: 'TN03EF9012',
    licenseNumber: 'KA4567890123456',
    violationDate: '2024-03-10T11:20:00Z',
    violationLocation: 'Madurai - Goripalayam Signal',
    violationType: 'OVERSPEEDING',
    section: '112 MV Act',
    fineAmount: 1500,
    status: 'PENDING',
    dueDate: '2024-04-10T23:59:59Z',
    policeStation: 'Goripalayam Traffic Police Station',
    officerName: 'S. Ramkumar',
    officerBadge: 'TN-TS-23456',
    evidence: [
      'https://echallan.tn.gov.in/evidence/tn202400345678_1.jpg',
      'https://echallan.tn.gov.in/evidence/tn202400345678_2.jpg',
      'https://echallan.tn.gov.in/evidence/tn202400345678_speed.jpg'
    ],
    governmentAuthority: 'Government of Tamil Nadu - Transport Department',
    paymentGateway: 'TN-TREASURY-2.0',
    referenceNumber: 'TN-TREAS-2024-345678',
    issuedDate: '2024-03-10T12:00:00Z',
    noticeNumber: 'NOTICE-2024-003456'
  },
  {
    challanNumber: 'TN202400456789',
    vehicleNumber: 'TN04GH3456',
    licenseNumber: 'MH2345678901234',
    violationDate: '2024-04-05T16:30:00Z',
    violationLocation: 'Salem - Yercaud Road Junction',
    violationType: 'PARKING VIOLATION',
    section: '122 MV Act',
    fineAmount: 200,
    status: 'PENDING',
    dueDate: '2024-05-05T23:59:59Z',
    policeStation: 'Salem Town Traffic Police Station',
    officerName: 'K. Manikandan',
    officerBadge: 'TN-TS-56789',
    evidence: [
      'https://echallan.tn.gov.in/evidence/tn202400456789_1.jpg'
    ],
    governmentAuthority: 'Government of Tamil Nadu - Transport Department',
    paymentGateway: 'TN-TREASURY-2.0',
    referenceNumber: 'TN-TREAS-2024-456789',
    issuedDate: '2024-04-05T17:00:00Z',
    noticeNumber: 'NOTICE-2024-004567'
  }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const challanNumber = searchParams.get('challanNumber');
    const vehicleNumber = searchParams.get('vehicleNumber');
    const licenseNumber = searchParams.get('licenseNumber');

    if (!challanNumber && !vehicleNumber && !licenseNumber) {
      return NextResponse.json({
        success: false,
        error: 'Please provide challan number, vehicle number, or license number',
        governmentPortal: 'TN E-Challan Services Portal v2.1',
      }, { status: 400 });
    }

    // Simulate government API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Search in mock database
    let foundChallan = null;

    if (challanNumber) {
      foundChallan = MOCK_CHALLAN_DATABASE.find(c => c.challanNumber === challanNumber);
    } else if (vehicleNumber) {
      foundChallan = MOCK_CHALLAN_DATABASE.find(c => c.vehicleNumber === vehicleNumber);
    } else if (licenseNumber) {
      foundChallan = MOCK_CHALLAN_DATABASE.find(c => c.licenseNumber === licenseNumber);
    }

    if (!foundChallan) {
      return NextResponse.json({
        success: false,
        error: 'No pending challan found for the given details',
        governmentPortal: 'TN E-Challan Services Portal v2.1',
        searchTimestamp: new Date().toISOString(),
        message: 'If you believe this is incorrect, please contact the traffic police station'
      }, { status: 404 });
    }

    // Return government-style response
    return NextResponse.json({
      success: true,
      governmentPortal: 'TN E-Challan Services Portal v2.1',
      data: {
        ...foundChallan,
        searchTimestamp: new Date().toISOString(),
        paymentOptions: {
          onlinePayment: true,
          offlinePayment: true,
          courtPayment: false,
        },
        discountAvailable: true,
        citizenPointsEligible: true,
        paymentGateway: 'TN-TREASURY-2.0',
        securityHash: `SHA-${foundChallan.challanNumber}-2024`,
        disclaimer: 'This is a computer-generated notice. Signature not required.',
      },
    });

  } catch (error: any) {
    console.error('Challan lookup error:', error);
    return NextResponse.json({
      success: false,
      error: 'TN E-Challan Services temporarily unavailable. Please try again later.',
      governmentPortal: 'TN E-Challan Services Portal v2.1',
      maintenanceMessage: 'System under maintenance. Contact RTO office for urgent matters.'
    }, { status: 500 });
  }
}