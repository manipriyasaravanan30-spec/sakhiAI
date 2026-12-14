import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

export async function runAutoSeed(client: any) {
  try {
    console.log('🌱 Starting automatic database initialization and seeding...');
    const db = drizzle(client, { schema });

    // Create tables
    await client.execute(`
      CREATE TABLE IF NOT EXISTS wards (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        zone TEXT,
        population INTEGER,
        area REAL,
        safety_index REAL,
        accessibility_index REAL,
        infrastructure_index REAL,
        lighting_coverage REAL,
        cctv_coverage REAL,
        geometry TEXT,
        created_at INTEGER NOT NULL
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS departments (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        head_name TEXT,
        contact_email TEXT,
        contact_phone TEXT,
        created_at INTEGER NOT NULL
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        role TEXT NOT NULL,
        avatar_url TEXT,
        ward_id TEXT,
        department_id TEXT,
        mobility_profile TEXT DEFAULT 'standard',
        accessibility_preferences TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (ward_id) REFERENCES wards(id),
        FOREIGN KEY (department_id) REFERENCES departments(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS facilities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        ward_id TEXT,
        address TEXT,
        operating_hours TEXT,
        is_accessible INTEGER DEFAULT 0,
        has_ramp INTEGER DEFAULT 0,
        has_accessible_toilet INTEGER DEFAULT 0,
        phone TEXT,
        status TEXT DEFAULT 'active',
        last_verified INTEGER,
        data_source TEXT DEFAULT 'synthetic',
        created_at INTEGER NOT NULL,
        FOREIGN KEY (ward_id) REFERENCES wards(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS road_segments (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        ward_id TEXT,
        start_lat REAL NOT NULL,
        start_lng REAL NOT NULL,
        end_lat REAL NOT NULL,
        end_lng REAL NOT NULL,
        geometry TEXT NOT NULL,
        length_meters REAL,
        lighting_score INTEGER DEFAULT 0,
        footpath_quality INTEGER DEFAULT 0,
        cctv_coverage INTEGER DEFAULT 0,
        crowd_density INTEGER DEFAULT 0,
        police_proximity INTEGER DEFAULT 0,
        hospital_proximity INTEGER DEFAULT 0,
        women_activity_score INTEGER DEFAULT 0,
        traffic_complexity INTEGER DEFAULT 0,
        overall_safety_score INTEGER DEFAULT 0,
        accessibility_score INTEGER DEFAULT 0,
        has_stairs INTEGER DEFAULT 0,
        has_ramp INTEGER DEFAULT 0,
        footpath_width REAL,
        surface_condition TEXT DEFAULT 'good',
        night_safety_score INTEGER DEFAULT 0,
        last_observed INTEGER,
        observation_confidence TEXT DEFAULT 'medium',
        data_source TEXT DEFAULT 'synthetic',
        created_at INTEGER NOT NULL,
        FOREIGN KEY (ward_id) REFERENCES wards(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS routes (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        origin_name TEXT,
        destination_name TEXT,
        origin_lat REAL NOT NULL,
        origin_lng REAL NOT NULL,
        destination_lat REAL NOT NULL,
        destination_lng REAL NOT NULL,
        geometry TEXT NOT NULL,
        distance_meters REAL NOT NULL,
        estimated_minutes REAL NOT NULL,
        estimated_cost REAL NOT NULL,
        overall_safety_score REAL NOT NULL,
        accessibility_score REAL NOT NULL,
        night_safety_score REAL NOT NULL,
        confidence_level TEXT DEFAULT 'medium',
        route_type TEXT NOT NULL,
        segment_ids TEXT,
        explanation TEXT,
        top_positive_factors TEXT,
        top_risks TEXT,
        data_limitations TEXT,
        ruleset_version TEXT DEFAULT 'v1.0',
        created_at INTEGER NOT NULL
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        severity TEXT NOT NULL,
        status TEXT DEFAULT 'submitted' NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        ward_id TEXT,
        reporter_id TEXT,
        is_anonymous INTEGER DEFAULT 0 NOT NULL,
        assigned_officer_id TEXT,
        department_id TEXT,
        media_urls TEXT,
        duplicate_of_id TEXT,
        rejection_reason TEXT,
        resolution_evidence TEXT,
        resolution_notes TEXT,
        citizen_feedback TEXT,
        citizen_rating INTEGER,
        sla_deadline INTEGER,
        acknowledged_at INTEGER,
        assigned_at INTEGER,
        resolved_at INTEGER,
        reopened_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (ward_id) REFERENCES wards(id),
        FOREIGN KEY (reporter_id) REFERENCES users(id),
        FOREIGN KEY (assigned_officer_id) REFERENCES users(id),
        FOREIGN KEY (department_id) REFERENCES departments(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS report_status_history (
        id TEXT PRIMARY KEY,
        report_id TEXT NOT NULL,
        from_status TEXT,
        to_status TEXT NOT NULL,
        changed_by TEXT NOT NULL,
        notes TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (report_id) REFERENCES reports(id),
        FOREIGN KEY (changed_by) REFERENCES users(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS recommendations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT NOT NULL,
        ward_id TEXT NOT NULL,
        priority TEXT NOT NULL,
        status TEXT DEFAULT 'proposed' NOT NULL,
        reporter_id TEXT,
        cost_band_low REAL,
        cost_band_high REAL,
        expected_impact TEXT,
        confidence TEXT DEFAULT 'medium',
        affected_users INTEGER,
        supporting_report_ids TEXT,
        evidence_summary TEXT,
        approved_by TEXT,
        approved_at INTEGER,
        completed_at INTEGER,
        baseline_measure TEXT,
        followup_measure TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (ward_id) REFERENCES wards(id),
        FOREIGN KEY (reporter_id) REFERENCES users(id),
        FOREIGN KEY (approved_by) REFERENCES users(id)
    );
  `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        details TEXT,
        ip_address TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS locations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        address TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        type TEXT DEFAULT 'popular',
        visit_count INTEGER DEFAULT 0,
        ward_id TEXT,
        created_at INTEGER NOT NULL,
        last_used_at INTEGER,
        FOREIGN KEY (ward_id) REFERENCES wards(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS route_cache (
        id TEXT PRIMARY KEY,
        from_lat REAL NOT NULL,
        from_lng REAL NOT NULL,
        to_lat REAL NOT NULL,
        to_lng REAL NOT NULL,
        profile TEXT NOT NULL,
        geometry TEXT NOT NULL,
        distance REAL NOT NULL,
        duration REAL NOT NULL,
        safety_score REAL,
        accessibility_score REAL,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS user_points (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        balance INTEGER DEFAULT 0 NOT NULL,
        total_earned INTEGER DEFAULT 0 NOT NULL,
        total_redeemed INTEGER DEFAULT 0 NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS points_transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        type TEXT NOT NULL,
        points INTEGER NOT NULL,
        description TEXT NOT NULL,
        source_type TEXT NOT NULL,
        source_id TEXT,
        balance_after INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS challan_redemptions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        challan_number TEXT NOT NULL,
        vehicle_number TEXT NOT NULL,
        original_amount REAL NOT NULL,
        points_used INTEGER NOT NULL,
        discount_amount REAL NOT NULL,
        final_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending' NOT NULL,
        transaction_id TEXT,
        government_reference TEXT,
        payment_gateway_response TEXT,
        created_at INTEGER NOT NULL,
        completed_at INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS sos_alerts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        status TEXT DEFAULT 'active' NOT NULL,
        urgency TEXT NOT NULL,
        type TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        accuracy REAL,
        address TEXT,
        description TEXT,
        mobile_number TEXT,
        officer_id TEXT,
        response_notes TEXT,
        resolved_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (officer_id) REFERENCES users(id)
      );
    `);

    // Clean old (skip if tables don't exist yet)
    try {
      await client.execute('DELETE FROM sos_alerts');
    } catch (e) {
      // Table might not exist yet
    }
    await client.execute('DELETE FROM audit_logs');
    await client.execute('DELETE FROM recommendations');
    await client.execute('DELETE FROM report_status_history');
    await client.execute('DELETE FROM reports');
    await client.execute('DELETE FROM routes');
    await client.execute('DELETE FROM road_segments');
    await client.execute('DELETE FROM facilities');
    await client.execute('DELETE FROM user_points');
    await client.execute('DELETE FROM points_transactions');
    await client.execute('DELETE FROM challan_redemptions');
    await client.execute('DELETE FROM users');
    await client.execute('DELETE FROM locations');
    await client.execute('DELETE FROM departments');
    await client.execute('DELETE FROM wards');
    await client.execute('DELETE FROM route_cache');

    const now = Date.now();
    const oneHour = 3600000;
    const oneDay = 86400000;
    const oneWeek = 604800000;

    // Seeding Wards (Sivaganga District Areas)
    const wardsData = [
      {
        id: 'ward_01',
        name: 'Sivaganga Town',
        zone: 'Zone A (District HQ)',
        population: 48000,
        area: 9.2,
        safetyIndex: 76.4,
        accessibilityIndex: 64.2,
        infrastructureIndex: 70.0,
        lightingCoverage: 75.0,
        cctvCoverage: 52.0,
        geometry: JSON.stringify({ type: 'Polygon', coordinates: [[[78.47, 9.83], [78.51, 9.83], [78.51, 9.87], [78.47, 9.87], [78.47, 9.83]]] }),
        createdAt: now - oneWeek,
      },
      {
        id: 'ward_02',
        name: 'Karaikudi',
        zone: 'Zone B (Municipal Hub)',
        population: 112000,
        area: 14.5,
        safetyIndex: 79.8,
        accessibilityIndex: 72.4,
        infrastructureIndex: 76.2,
        lightingCoverage: 82.0,
        cctvCoverage: 64.0,
        geometry: JSON.stringify({ type: 'Polygon', coordinates: [[[78.76, 10.05], [78.81, 10.05], [78.81, 10.10], [78.76, 10.10], [78.76, 10.05]]] }),
        createdAt: now - oneWeek,
      },
      {
        id: 'ward_03',
        name: 'Devakottai & Kalayarkoil',
        zone: 'Zone C (Eastern Taluk)',
        population: 68000,
        area: 12.8,
        safetyIndex: 66.5,
        accessibilityIndex: 58.1,
        infrastructureIndex: 61.4,
        lightingCoverage: 62.0,
        cctvCoverage: 40.0,
        geometry: JSON.stringify({ type: 'Polygon', coordinates: [[[78.62, 9.83], [78.84, 9.83], [78.84, 9.97], [78.62, 9.97], [78.62, 9.83]]] }),
        createdAt: now - oneWeek,
      },
      {
        id: 'ward_04',
        name: 'Manamadurai & Thiruppuvanam',
        zone: 'Zone D (Southern & Western)',
        population: 59000,
        area: 15.1,
        safetyIndex: 61.3,
        accessibilityIndex: 52.2,
        infrastructureIndex: 56.1,
        lightingCoverage: 54.0,
        cctvCoverage: 35.0,
        geometry: JSON.stringify({ type: 'Polygon', coordinates: [[[78.18, 9.67], [78.48, 9.67], [78.48, 9.87], [78.18, 9.87], [78.18, 9.67]]] }),
        createdAt: now - oneWeek,
      },
    ];

    for (const ward of wardsData) {
      await db.insert(schema.wards).values(ward);
    }

    // Seeding Departments
    const deptsData = [
      { id: 'dept_eng', name: 'Engineering & Roads', description: 'Handles road maintenance, footpaths, ramps, and physical barriers.', headName: 'Er. S. Selvam', contactEmail: 'engineering@sivaganga.tn.gov.in', contactPhone: '+914575240345', createdAt: now - oneWeek },
      { id: 'dept_elec', name: 'Electrical & Lighting', description: 'Manages municipal lighting, streetlight grids, and solar safety lights.', headName: 'Er. R. Baskaran', contactEmail: 'electrical@sivaganga.tn.gov.in', contactPhone: '+914575240346', createdAt: now - oneWeek },
      { id: 'dept_health', name: 'Health & Sanitation', description: 'Handles public health, sanitation block maintenance, waste clearing.', headName: 'Dr. M. Radhika', contactEmail: 'health@sivaganga.tn.gov.in', contactPhone: '+914575240347', createdAt: now - oneWeek },
      { id: 'dept_traffic', name: 'Traffic & Transport', description: 'Collaborates on pedestrian crossings, signals, bus shelters, safety signage.', headName: 'K. Balaji (DSP)', contactEmail: 'traffic@sivagangapolice.tn.gov.in', contactPhone: '+914575240920', createdAt: now - oneWeek },
    ];

    for (const dept of deptsData) {
      await db.insert(schema.departments).values(dept);
    }

    // Seeding Users
    const usersData = [
      { id: 'usr_citizen1', name: 'Priya', email: 'priya@gmail.com', phone: '+919876543210', role: 'citizen', mobilityProfile: 'standard', createdAt: now - oneWeek, updatedAt: now - oneWeek },
      { id: 'usr_citizen2', name: 'Kavitha Raman', email: 'kavitha@demo.sakihai.in', phone: '+919876543211', role: 'citizen', mobilityProfile: 'wheelchair', createdAt: now - oneWeek, updatedAt: now - oneWeek },
      { id: 'usr_officer1', name: 'Rajesh Kumar', email: 'rajesh@gmail.com', phone: '+919876543212', role: 'officer', wardId: 'ward_01', departmentId: 'dept_elec', mobilityProfile: 'standard', createdAt: now - oneWeek, updatedAt: now - oneWeek },
      { id: 'usr_commissioner1', name: 'Dr. Anitha Selvam', email: 'anitha@demo.sakihai.in', phone: '+919876543213', role: 'commissioner', mobilityProfile: 'standard', createdAt: now - oneWeek, updatedAt: now - oneWeek },
    ];

    for (const u of usersData) {
      await db.insert(schema.users).values(u);
    }

    // Seeding Facilities (Sivaganga District)
    const facilitiesData = [
      { id: 'fac_pol_1', name: 'Sivaganga Town Police Station', type: 'police_station', latitude: 9.8490, longitude: 78.4830, wardId: 'ward_01', address: 'Gandhi Veethi, Near Aranmanai, Sivaganga', isAccessible: 1, phone: '04575-240220', createdAt: now },
      { id: 'fac_pol_2', name: 'All Women Police Station (AWPS Sivaganga)', type: 'police_station', latitude: 9.8565, longitude: 78.4865, wardId: 'ward_01', address: 'CB Colony, Collectorate Rd (NH 226)', isAccessible: 1, phone: '04575-240185', createdAt: now },
      { id: 'fac_pol_3', name: 'Karaikudi North Police Station', type: 'police_station', latitude: 10.0785, longitude: 78.7845, wardId: 'ward_02', address: '100 Feet Road, Karaikudi', isAccessible: 1, phone: '04565-238100', createdAt: now },
      { id: 'fac_pol_4', name: 'All Women Police Station (AWPS Karaikudi)', type: 'police_station', latitude: 10.0748, longitude: 78.7830, wardId: 'ward_02', address: 'Near New Bus Stand, Karaikudi', isAccessible: 1, phone: '04565-238285', createdAt: now },
      { id: 'fac_pol_5', name: 'Devakottai Town Police Station', type: 'police_station', latitude: 9.9482, longitude: 78.8215, wardId: 'ward_03', address: 'Anna Salai, Devakottai', isAccessible: 1, phone: '04561-272100', createdAt: now },
      { id: 'fac_pol_6', name: 'Kalayarkoil Police Station', type: 'police_station', latitude: 9.8465, longitude: 78.6305, wardId: 'ward_03', address: 'NH 85 Tondi Rd, Kalayarkoil', isAccessible: 1, phone: '04575-232100', createdAt: now },
      { id: 'fac_pol_7', name: 'Manamadurai Police Station & AWPS', type: 'police_station', latitude: 9.6838, longitude: 78.4548, wardId: 'ward_04', address: 'Railway Junction Road, Manamadurai', isAccessible: 1, phone: '04574-268100', createdAt: now },
      { id: 'fac_hosp_1', name: 'Govt. Sivagangai Medical College & Hospital', type: 'hospital', latitude: 9.8377, longitude: 78.4791, wardId: 'ward_01', address: 'Melavaniankudi, Manamadurai Main Rd, Sivaganga', isAccessible: 1, createdAt: now },
      { id: 'fac_hosp_2', name: 'Karaikudi Govt. Headquarters Hospital', type: 'hospital', latitude: 10.0710, longitude: 78.7785, wardId: 'ward_02', address: 'Hospital Road, Karaikudi', isAccessible: 1, createdAt: now },
      { id: 'fac_hosp_3', name: 'Devakottai Government Hospital', type: 'hospital', latitude: 9.9495, longitude: 78.8170, wardId: 'ward_03', address: 'Hospital Street, Devakottai', isAccessible: 1, createdAt: now },
      { id: 'fac_bus_1', name: 'Sivaganga Bus Stand', type: 'bus_stop', latitude: 9.8483, longitude: 78.4894, wardId: 'ward_01', address: 'SH 34 Town Center, Sivaganga', isAccessible: 1, hasRamp: 1, createdAt: now },
      { id: 'fac_bus_2', name: 'Karaikudi New Bus Stand', type: 'bus_stop', latitude: 10.0737, longitude: 78.7814, wardId: 'ward_02', address: 'New Bus Stand Rd, Karaikudi', isAccessible: 1, hasRamp: 1, createdAt: now },
      { id: 'fac_bus_3', name: 'Devakottai Anna Bus Stand', type: 'bus_stop', latitude: 9.9475, longitude: 78.8209, wardId: 'ward_03', address: 'Anna Salai, Devakottai', isAccessible: 1, hasRamp: 1, createdAt: now },
      { id: 'fac_bus_4', name: 'Kalayarkoil Bus Stand', type: 'bus_stop', latitude: 9.8457, longitude: 78.6314, wardId: 'ward_03', address: 'Temple East Plaza, Kalayarkoil', isAccessible: 0, hasRamp: 0, createdAt: now },
      { id: 'fac_bus_5', name: 'Manamadurai Bus Stand', type: 'bus_stop', latitude: 9.6805, longitude: 78.4580, wardId: 'ward_04', address: 'Madurai–Rameswaram Rd, Manamadurai', isAccessible: 1, hasRamp: 1, createdAt: now },
      { id: 'fac_ep_1', name: 'Sivaganga Aranmanai Emergency Pillar', type: 'emergency_point', latitude: 9.8482, longitude: 78.4838, wardId: 'ward_01', isAccessible: 1, createdAt: now },
      { id: 'fac_cctv_1', name: 'Sivaganga Bus Stand CCTV Hub', type: 'cctv', latitude: 9.8486, longitude: 78.4888, wardId: 'ward_01', isAccessible: 1, createdAt: now },
      { id: 'fac_cctv_2', name: 'Karaikudi 100 Feet Rd CCTV Node', type: 'cctv', latitude: 10.0760, longitude: 78.7846, wardId: 'ward_02', isAccessible: 1, createdAt: now },
      { id: 'fac_cctv_3', name: 'Alagappa University Roundabout CCTV', type: 'cctv', latitude: 10.0850, longitude: 78.7939, wardId: 'ward_02', isAccessible: 1, createdAt: now },
      { id: 'fac_cctv_4', name: 'Nattarasankottai NH 85 Checkpost CCTV', type: 'cctv', latitude: 9.8628, longitude: 78.5426, wardId: 'ward_03', isAccessible: 1, createdAt: now },
      { id: 'fac_toilet_1', name: 'Sivaganga Bus Stand Public Sanitation Complex', type: 'public_toilet', latitude: 9.8478, longitude: 78.4890, wardId: 'ward_01', address: 'Sivaganga Bus Stand South Bay', isAccessible: 1, hasAccessibleToilet: 1, createdAt: now },
      { id: 'fac_toilet_2', name: 'Karaikudi New Bus Stand Women Restrooms', type: 'public_toilet', latitude: 10.0734, longitude: 78.7810, wardId: 'ward_02', address: 'Karaikudi New Bus Stand', isAccessible: 1, hasAccessibleToilet: 1, createdAt: now },
      { id: 'fac_safe_1', name: '24/7 Apollo Pharmacy Safe Haven (Sivaganga)', type: 'safe_space', latitude: 9.8485, longitude: 78.4882, wardId: 'ward_01', address: 'Opposite Sivaganga Bus Stand', isAccessible: 1, phone: '04575-241100', createdAt: now },
      { id: 'fac_safe_2', name: '24/7 MedPlus Pharmacy Safe Haven (Karaikudi)', type: 'safe_space', latitude: 10.0787, longitude: 78.7895, wardId: 'ward_02', address: 'Sekkalai / College Road, Karaikudi', isAccessible: 1, phone: '04565-231100', createdAt: now },
      { id: 'fac_safe_3', name: 'Govt. Medical College 24/7 Women Helpdesk', type: 'safe_space', latitude: 9.8392, longitude: 78.4805, wardId: 'ward_01', address: 'GSMCH Casualty Gate, Sivaganga', isAccessible: 1, phone: '04575-243300', createdAt: now },
    ];

    for (const f of facilitiesData) {
      await db.insert(schema.facilities).values(f);
    }

    // Seeding Road Segments (Sivaganga & Karaikudi)
    const roadSegmentsData = [
      { id: 'seg_svg_01', name: 'Collectorate – Aranmanai SH 34 Corridor', wardId: 'ward_01', startLat: 9.8615, startLng: 78.4907, endLat: 9.8483, endLng: 78.4894, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.4907, 9.8615], [78.4856, 9.8564], [78.4832, 9.8484], [78.4894, 9.8483]] }), lengthMeters: 2400, lightingScore: 92, footpathQuality: 84, cctvCoverage: 88, crowdDensity: 85, policeProximity: 90, hospitalProximity: 85, womenActivityScore: 86, trafficComplexity: 60, overallSafetyScore: 90, accessibilityScore: 86, hasStairs: 0, hasRamp: 1, footpathWidth: 1.8, surfaceCondition: 'good', nightSafetyScore: 88, createdAt: now },
      { id: 'seg_svg_02', name: 'Sivaganga Bus Stand – Govt Medical College Rd', wardId: 'ward_01', startLat: 9.8483, startLng: 78.4894, endLat: 9.8377, endLng: 78.4791, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.4894, 9.8483], [78.4832, 9.8480], [78.4828, 9.8420], [78.4791, 9.8377]] }), lengthMeters: 2800, lightingScore: 88, footpathQuality: 80, cctvCoverage: 82, crowdDensity: 80, policeProximity: 88, hospitalProximity: 95, womenActivityScore: 84, trafficComplexity: 55, overallSafetyScore: 88, accessibilityScore: 85, hasStairs: 0, hasRamp: 1, footpathWidth: 1.8, surfaceCondition: 'good', nightSafetyScore: 86, createdAt: now },
      { id: 'seg_svg_03', name: 'Vaniyangudi Tank Bund Bypass', wardId: 'ward_01', startLat: 9.8528, startLng: 78.4799, endLat: 9.8442, endLng: 78.4744, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.4799, 9.8528], [78.4762, 9.8480], [78.4744, 9.8442]] }), lengthMeters: 1650, lightingScore: 28, footpathQuality: 32, cctvCoverage: 0, crowdDensity: 18, policeProximity: 30, hospitalProximity: 55, womenActivityScore: 20, trafficComplexity: 45, overallSafetyScore: 36, accessibilityScore: 40, hasStairs: 0, hasRamp: 0, footpathWidth: 0.8, surfaceCondition: 'poor', nightSafetyScore: 24, createdAt: now },
      { id: 'seg_kkd_01', name: 'Karaikudi 100 Feet Road Arterial', wardId: 'ward_02', startLat: 10.0737, startLng: 78.7814, endLat: 10.0789, endLng: 78.7846, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.7814, 10.0737], [78.7845, 10.0731], [78.7846, 10.0789]] }), lengthMeters: 1100, lightingScore: 95, footpathQuality: 88, cctvCoverage: 90, crowdDensity: 92, policeProximity: 92, hospitalProximity: 88, womenActivityScore: 90, trafficComplexity: 65, overallSafetyScore: 93, accessibilityScore: 90, hasStairs: 0, hasRamp: 1, footpathWidth: 2.0, surfaceCondition: 'good', nightSafetyScore: 92, createdAt: now },
      { id: 'seg_kkd_02', name: 'Sekkalai – Alagappa Univ & CECRI Rd', wardId: 'ward_02', startLat: 10.0789, startLng: 78.7846, endLat: 10.0853, endLng: 78.7999, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.7846, 10.0789], [78.7939, 10.0786], [78.7939, 10.0894], [78.7999, 10.0853]] }), lengthMeters: 3100, lightingScore: 91, footpathQuality: 85, cctvCoverage: 85, crowdDensity: 88, policeProximity: 88, hospitalProximity: 80, womenActivityScore: 89, trafficComplexity: 55, overallSafetyScore: 91, accessibilityScore: 88, hasStairs: 0, hasRamp: 1, footpathWidth: 1.9, surfaceCondition: 'good', nightSafetyScore: 89, createdAt: now },
      { id: 'seg_kkd_03', name: 'Kallukatti Tank & Rail Track Shortcut', wardId: 'ward_02', startLat: 10.0737, startLng: 78.7814, endLat: 10.0848, endLng: 78.7845, geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.7814, 10.0737], [78.7804, 10.0767], [78.7805, 10.0849], [78.7845, 10.0848]] }), lengthMeters: 1850, lightingScore: 30, footpathQuality: 35, cctvCoverage: 0, crowdDensity: 22, policeProximity: 35, hospitalProximity: 50, womenActivityScore: 22, trafficComplexity: 40, overallSafetyScore: 38, accessibilityScore: 35, hasStairs: 1, hasRamp: 0, footpathWidth: 0.8, surfaceCondition: 'poor', nightSafetyScore: 25, createdAt: now },
    ];

    for (const seg of roadSegmentsData) {
      await db.insert(schema.roadSegments).values(seg);
    }

    // Seeding Routes
    const routesData = [
      {
        id: 'route_safest_svg_sh34',
        name: 'via Aranmanai & Sivaganga Bus Stand (SH 34 · 100% Lit)',
        originName: 'Sivaganga District Collectorate',
        destinationName: 'Govt. Medical College Hospital',
        originLat: 9.8615,
        originLng: 78.4907,
        destinationLat: 9.8377,
        destinationLng: 78.4791,
        geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.4899, 9.8622], [78.4856, 9.8564], [78.4832, 9.8484], [78.4894, 9.8483], [78.4832, 9.8480], [78.4828, 9.8420], [78.4790, 9.8378]] }),
        distanceMeters: 5200,
        estimatedMinutes: 13,
        estimatedCost: 15,
        overallSafetyScore: 94,
        accessibilityScore: 91,
        nightSafetyScore: 92,
        confidenceLevel: 'high',
        routeType: 'safest',
        segmentIds: JSON.stringify(['seg_svg_01', 'seg_svg_02']),
        explanation: 'Recommended by SakhiAI as Sivaganga Town\'s safest corridor with 100% municipal LED lighting, AWPS Sivaganga, Aranmanai CCTV hub, and continuous bus stand visibility.',
        topPositiveFactors: JSON.stringify(['100% LED lighting', 'AWPS & Town Police Station coverage', '24/7 medical safe havens']),
        topRisks: JSON.stringify(['Moderate evening bus traffic near Sivaganga Bus Stand']),
        dataLimitations: JSON.stringify(['Peak traffic delays estimated']),
        createdAt: now,
      },
      {
        id: 'route_google_svg_tankbund',
        name: 'via Vaniyangudi Tank Bund Bypass (Google Maps #1 Fastest)',
        originName: 'Sivaganga District Collectorate',
        destinationName: 'Govt. Medical College Hospital',
        originLat: 9.8615,
        originLng: 78.4907,
        destinationLat: 9.8377,
        destinationLng: 78.4791,
        geometry: JSON.stringify({ type: 'LineString', coordinates: [[78.4899, 9.8622], [78.4834, 9.8523], [78.4780, 9.8502], [78.4735, 9.8466], [78.4768, 9.8436], [78.4790, 9.8378]] }),
        distanceMeters: 4800,
        estimatedMinutes: 11,
        estimatedCost: 15,
        overallSafetyScore: 44,
        accessibilityScore: 52,
        nightSafetyScore: 34,
        confidenceLevel: 'high',
        routeType: 'fastest',
        segmentIds: JSON.stringify(['seg_svg_03']),
        explanation: 'Fastest vehicular path along western tank bund embankment; unlit after sunset with zero CCTV and stray dog reports.',
        topPositiveFactors: JSON.stringify(['Avoids town bazaar signals']),
        topRisks: JSON.stringify(['900m unlit embankment', 'Stray dog packs', 'Zero CCTV']),
        dataLimitations: JSON.stringify(['Night safety data verified by citizen reports']),
        createdAt: now,
      },
    ];

    for (const r of routesData) {
      await db.insert(schema.routes).values(r);
    }

    // Seeding Reports (Sivaganga District hazard locations along risky corridors)
    const reportsData = [
      { id: 'rpt_001', title: 'Complete lighting outage on Vaniyangudi Tank Bund bypass', description: 'A 900m embankment stretch west of Sivaganga town is pitch dark after 6:30 PM, making it unsafe for hospital staff and women commuters.', category: 'broken_streetlight', severity: 'critical', status: 'assigned', latitude: 9.8466, longitude: 78.4735, wardId: 'ward_01', reporterId: 'usr_citizen1', isAnonymous: 0, assignedOfficerId: 'usr_officer1', departmentId: 'dept_elec', mediaUrls: JSON.stringify([]), slaDeadline: now + oneDay * 1, createdAt: now - oneDay * 2, updatedAt: now - oneHour * 2 },
      { id: 'rpt_002', title: 'Aggressive stray dog pack near Vaniyangudi brick-kiln turnoff', description: 'Pack of stray dogs chasing two-wheelers and pedestrians along the isolated outer bypass road after dusk.', category: 'animal_hazard', severity: 'high', status: 'submitted', latitude: 9.8502, longitude: 78.4780, wardId: 'ward_01', isAnonymous: 1, slaDeadline: now + oneDay * 2, createdAt: now - oneHour * 4, updatedAt: now - oneHour * 4 },
      { id: 'rpt_003', title: 'Broken streetlight & dark rail track crossing at Kallukatti', description: 'Unmanned railway crossing shortcut between Karaikudi New Bus Stand and Alagappa campus has non-functional floodlights.', category: 'broken_streetlight', severity: 'critical', status: 'verified', latitude: 10.0820, longitude: 78.7805, wardId: 'ward_02', reporterId: 'usr_citizen2', isAnonymous: 0, departmentId: 'dept_elec', mediaUrls: JSON.stringify([]), slaDeadline: now + oneDay * 1, createdAt: now - oneDay * 1, updatedAt: now - oneHour * 3 },
      { id: 'rpt_004', title: 'Harassment hotspot reported near Kallukatti tank backlane', description: 'Female students using the backlane shortcut reported eve-teasing and loitering near rear compound walls after 7 PM.', category: 'harassment_report', severity: 'critical', status: 'verified', latitude: 10.0846, longitude: 78.7857, wardId: 'ward_02', reporterId: 'usr_citizen1', isAnonymous: 0, departmentId: 'dept_traffic', slaDeadline: now + oneDay * 1, createdAt: now - oneHour * 8, updatedAt: now - oneHour * 8 },
      { id: 'rpt_005', title: 'Unsafe pedestrian crossing upgraded at Sivaganga Aranmanai', description: 'Pedestrian signal and zebra markings restored near Aranmanai school and bus plaza.', category: 'unsafe_crossing', severity: 'medium', status: 'resolved', latitude: 9.8484, longitude: 78.4832, wardId: 'ward_01', reporterId: 'usr_citizen1', isAnonymous: 0, assignedOfficerId: 'usr_officer1', departmentId: 'dept_traffic', resolutionNotes: 'Zebra crossing repainted and LED warning beacons installed.', resolvedAt: now - oneDay * 3, createdAt: now - oneWeek, updatedAt: now - oneDay * 3 },
      { id: 'rpt_006', title: 'Unlit freight godown backlane behind Karaikudi Railway Junction', description: 'Passengers exiting east goods yard shortcut face pitch-black blind curves and loitering groups.', category: 'harassment_report', severity: 'critical', status: 'submitted', latitude: 10.0755, longitude: 78.7937, wardId: 'ward_02', isAnonymous: 1, slaDeadline: now + oneDay * 1, createdAt: now - oneHour * 2, updatedAt: now - oneHour * 2 },
      { id: 'rpt_007', title: 'Missing wheelchair kerb ramp at Karaikudi Sekkalai junction', description: 'High footpath kerb near bus bay forces wheelchair users onto busy carriageway.', category: 'missing_ramp', severity: 'high', status: 'in_progress', latitude: 10.0789, longitude: 78.7846, wardId: 'ward_02', reporterId: 'usr_citizen2', isAnonymous: 0, assignedOfficerId: 'usr_officer1', departmentId: 'dept_eng', slaDeadline: now + oneDay * 2, createdAt: now - oneDay * 4, updatedAt: now - oneDay * 1 },
      { id: 'rpt_008', title: '6 km unlit rural tank bund on Ariyakudi–Kandanur shortcut', description: 'Inter-village shortcut between Devakottai and Karaikudi lacks streetlights, CCTV, and emergency shelters.', category: 'broken_streetlight', severity: 'critical', status: 'verified', latitude: 9.9962, longitude: 78.8081, wardId: 'ward_03', isAnonymous: 1, slaDeadline: now + oneDay * 1, createdAt: now - oneDay * 1, updatedAt: now - oneHour * 5 },
      { id: 'rpt_009', title: 'Unlit agricultural link road near Maravamangalam', description: 'Single-lane rural link between Sivaganga and Kalayarkoil is completely dark after sunset.', category: 'broken_streetlight', severity: 'high', status: 'submitted', latitude: 9.8312, longitude: 78.5693, wardId: 'ward_03', isAnonymous: 0, reporterId: 'usr_citizen1', slaDeadline: now + oneDay * 2, createdAt: now - oneHour * 6, updatedAt: now - oneHour * 6 },
      { id: 'rpt_010', title: 'High-speed sand lorries & unlit curve on Vaigai outer bypass', description: 'Freight lorries overtaking without streetlights or pedestrian shoulders between Manamadurai and Sivaganga.', category: 'unsafe_crossing', severity: 'critical', status: 'submitted', latitude: 9.7702, longitude: 78.4415, wardId: 'ward_04', isAnonymous: 0, reporterId: 'usr_citizen1', slaDeadline: now + oneDay * 1, createdAt: now - oneDay * 2, updatedAt: now - oneHour * 1 },
      { id: 'rpt_011', title: 'Waterlogging near Manamadurai Junction underpass', description: 'Rainwater pooling near station approach forces commuters onto vehicle lanes.', category: 'flooding', severity: 'high', status: 'assigned', latitude: 9.6868, longitude: 78.4526, wardId: 'ward_04', isAnonymous: 0, assignedOfficerId: 'usr_officer1', departmentId: 'dept_eng', slaDeadline: now + oneDay * 2, createdAt: now - oneHour * 7, updatedAt: now - oneHour * 7 },
    ];

    for (const rep of reportsData) {
      await db.insert(schema.reports).values(rep);
    }

    // Seeding Status History
    const histories = [
      { id: 'hist_001_1', reportId: 'rpt_001', fromStatus: 'submitted', toStatus: 'verified', changedBy: 'usr_officer1', notes: 'Verified location and lighting outage on Vaniyangudi bund.', createdAt: now - oneDay - oneHour * 6 },
      { id: 'hist_001_2', reportId: 'rpt_001', fromStatus: 'verified', toStatus: 'assigned', changedBy: 'usr_officer1', notes: 'Assigned to Electrical Department team.', createdAt: now - oneDay },
      { id: 'hist_007_1', reportId: 'rpt_007', fromStatus: 'submitted', toStatus: 'assigned', changedBy: 'usr_officer1', notes: 'Assigned to Engineering department.', createdAt: now - oneDay * 3 },
      { id: 'hist_007_2', reportId: 'rpt_007', fromStatus: 'assigned', toStatus: 'in_progress', changedBy: 'usr_officer1', notes: 'Ramp construction underway.', createdAt: now - oneDay * 1 },
      { id: 'hist_005_1', reportId: 'rpt_005', fromStatus: 'submitted', toStatus: 'assigned', changedBy: 'usr_officer1', notes: 'Assigned to Traffic dept.', createdAt: now - oneDay * 6 },
      { id: 'hist_005_2', reportId: 'rpt_005', fromStatus: 'assigned', toStatus: 'resolved', changedBy: 'usr_officer1', notes: 'Pedestrian crossing beacons activated.', createdAt: now - oneDay * 3 },
    ];

    for (const hist of histories) {
      await db.insert(schema.reportStatusHistory).values(hist);
    }

    // Seeding Recommendations
    const recommendationsData = [
      { id: 'rec_001', title: 'Vaniyangudi Tank Bund Solar Streetlight Grid', description: 'Install 30 solar LED poles along the 900m western tank bund bypass in Sivaganga.', type: 'streetlight_repair', wardId: 'ward_01', priority: 'critical', status: 'proposed', reporterId: 'usr_citizen1', costBandLow: 220000, costBandHigh: 360000, expectedImpact: 'Eliminates pitch-dark blind spot for Medical College & town commuters.', confidence: 'high', affectedUsers: 4500, supportingReportIds: JSON.stringify(['rpt_001', 'rpt_002']), evidenceSummary: '11 citizen complaints in 15 days.', createdAt: now - oneDay * 3, updatedAt: now - oneDay * 3 },
      { id: 'rec_002', title: 'Kallukatti Rail Shortcut CCTV & Illumination', description: 'Install high-mast LED floodlights and 4 police CCTV nodes along Kallukatti tank & rail crossing.', type: 'cctv_installation', wardId: 'ward_02', priority: 'critical', status: 'proposed', reporterId: 'usr_citizen1', costBandLow: 350000, costBandHigh: 520000, expectedImpact: 'Protects ~8,000 Alagappa Univ & CECRI commuters.', confidence: 'high', affectedUsers: 8000, supportingReportIds: JSON.stringify(['rpt_003', 'rpt_004']), evidenceSummary: '13 student safety reports.', createdAt: now - oneDay * 2, updatedAt: now - oneDay * 2 },
      { id: 'rec_003', title: 'Karaikudi Sekkalai Accessibility Kerb Ramps', description: 'Accessible ramp installation at Sekkalai & New Bus Stand bays.', type: 'ramp_installation', wardId: 'ward_02', priority: 'high', status: 'approved', reporterId: 'usr_citizen2', costBandLow: 120000, costBandHigh: 180000, expectedImpact: 'Enables safe wheelchair & stroller access.', confidence: 'high', affectedUsers: 1200, supportingReportIds: JSON.stringify(['rpt_007']), evidenceSummary: 'Citizen feedback and accessibility audit.', approvedBy: 'usr_commissioner1', approvedAt: now - oneHour * 12, createdAt: now - oneDay * 4, updatedAt: now - oneHour * 12 },
    ];

    for (const rec of recommendationsData) {
      await db.insert(schema.recommendations).values(rec);
    }

    // Seeding Citizen User Points & Points Transactions
    await db.insert(schema.userPoints).values({
      id: 'up_citizen1',
      userId: 'usr_citizen1',
      balance: 20,
      totalEarned: 20,
      totalRedeemed: 0,
      createdAt: now - oneWeek,
      updatedAt: now - oneHour * 8,
    });

    await db.insert(schema.pointsTransactions).values([
      {
        id: 'pt_rep_rpt_005',
        userId: 'usr_citizen1',
        type: 'earned',
        points: 10,
        description: 'Report resolved: Unsafe pedestrian crossing upgraded at Sivaganga Aranmanai',
        sourceType: 'report_verified',
        sourceId: 'rpt_005',
        balanceAfter: 10,
        createdAt: now - oneDay * 3,
      },
      {
        id: 'pt_rep_rpt_004',
        userId: 'usr_citizen1',
        type: 'earned',
        points: 10,
        description: 'Report verified: Harassment hotspot reported near Kallukatti tank backlane',
        sourceType: 'report_verified',
        sourceId: 'rpt_004',
        balanceAfter: 20,
        createdAt: now - oneHour * 8,
      },
    ]);

    // Seeding Popular Sivaganga District Locations
    const sivagangaLocations = [
      { id: 'loc_svg_collectorate', name: 'Sivaganga District Collectorate', address: 'Collectorate Campus, NH 226, Sivaganga', latitude: 9.8615, longitude: 78.4907, type: 'landmark', wardId: 'ward_01', createdAt: now, lastUsedAt: now },
      { id: 'loc_svg_bus_stand', name: 'Sivaganga Bus Stand', address: 'SH 34 Town Center, Sivaganga', latitude: 9.8483, longitude: 78.4894, type: 'popular', wardId: 'ward_01', createdAt: now, lastUsedAt: now },
      { id: 'loc_svg_gmch', name: 'Govt. Sivagangai Medical College & Hospital', address: 'Melavaniankudi, Manamadurai Rd, Sivaganga', latitude: 9.8377, longitude: 78.4791, type: 'landmark', wardId: 'ward_01', createdAt: now, lastUsedAt: now },
      { id: 'loc_svg_rly', name: 'Sivaganga Railway Station (SVGA)', address: 'Station Road, Sivaganga', latitude: 9.8556, longitude: 78.5009, type: 'popular', wardId: 'ward_01', createdAt: now, lastUsedAt: now },
      { id: 'loc_svg_aranmanai', name: 'Rani Velu Nachiyar Palace (Aranmanai)', address: 'Aranmanai Veethi, Sivaganga', latitude: 9.8465, longitude: 78.4835, type: 'landmark', wardId: 'ward_01', createdAt: now, lastUsedAt: now },
      { id: 'loc_kkd_nbs', name: 'Karaikudi New Bus Stand', address: 'New Bus Stand Rd, Karaikudi, Sivaganga District', latitude: 10.0737, longitude: 78.7814, type: 'popular', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_kkd_alagappa', name: 'Alagappa University Campus', address: 'Alagappapuram, Karaikudi, Sivaganga District', latitude: 10.0781, longitude: 78.7830, type: 'landmark', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_kkd_cecri', name: 'CSIR-CECRI & Alagappa Univ North Gate', address: 'College Road, Karaikudi, Sivaganga District', latitude: 10.0853, longitude: 78.7999, type: 'landmark', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_kkd_rly', name: 'Karaikudi Railway Junction (KKDI)', address: 'Station Road, Karaikudi, Sivaganga District', latitude: 10.0678, longitude: 78.7924, type: 'popular', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_kkd_100ft', name: 'Karaikudi 100 Feet Road (Sekkalai)', address: '100 Feet Road, Karaikudi', latitude: 10.0760, longitude: 78.7846, type: 'popular', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_dvk_bus', name: 'Devakottai Anna Bus Stand', address: 'Anna Salai, Devakottai, Sivaganga District', latitude: 9.9475, longitude: 78.8209, type: 'popular', wardId: 'ward_03', createdAt: now, lastUsedAt: now },
      { id: 'loc_kyk_temple', name: 'Kalayarkoil Swarnakaleeswarar Temple', address: 'Kalayarkoil, Sivaganga District', latitude: 9.8457, longitude: 78.6314, type: 'landmark', wardId: 'ward_03', createdAt: now, lastUsedAt: now },
      { id: 'loc_nattarasankottai', name: 'Nattarasankottai Junction (NH 85)', address: 'Nattarasankottai, Sivaganga District', latitude: 9.8628, longitude: 78.5426, type: 'popular', wardId: 'ward_03', createdAt: now, lastUsedAt: now },
      { id: 'loc_mnm_rly', name: 'Manamadurai Railway Junction', address: 'Railway Junction Rd, Manamadurai, Sivaganga District', latitude: 9.6822, longitude: 78.4541, type: 'popular', wardId: 'ward_04', createdAt: now, lastUsedAt: now },
      { id: 'loc_mnm_bus', name: 'Manamadurai Bus Stand', address: 'NH 85, Manamadurai, Sivaganga District', latitude: 9.6805, longitude: 78.4580, type: 'popular', wardId: 'ward_04', createdAt: now, lastUsedAt: now },
      { id: 'loc_tpt_bus', name: 'Thiruppathur Bus Stand', address: 'Thiruppathur, Sivaganga District', latitude: 10.1243, longitude: 78.5855, type: 'popular', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_pillaiyarpatti', name: 'Pillaiyarpatti Karpaga Vinayagar Temple', address: 'Pillaiyarpatti, Sivaganga District', latitude: 10.1226, longitude: 78.6693, type: 'landmark', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_kunnakudi', name: 'Kunnakudi Murugan Temple', address: 'Kundrakudi, Sivaganga District', latitude: 10.1150, longitude: 78.6992, type: 'landmark', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
      { id: 'loc_tpv_bus', name: 'Thiruppuvanam Bus Stand', address: 'Thiruppuvanam, Sivaganga District', latitude: 9.8256, longitude: 78.2579, type: 'popular', wardId: 'ward_04', createdAt: now, lastUsedAt: now },
      { id: 'loc_keezhadi', name: 'Keezhadi Heritage Museum', address: 'Keezhadi, Thiruppuvanam Taluk, Sivaganga District', latitude: 9.8636, longitude: 78.1850, type: 'landmark', wardId: 'ward_04', createdAt: now, lastUsedAt: now },
      { id: 'loc_ilayangudi', name: 'Ilayangudi Bus Stand', address: 'Ilayangudi, Sivaganga District', latitude: 9.6288, longitude: 78.6267, type: 'popular', wardId: 'ward_04', createdAt: now, lastUsedAt: now },
      { id: 'loc_singampunari', name: 'Singampunari Bus Stand', address: 'Singampunari, Sivaganga District', latitude: 10.1862, longitude: 78.4150, type: 'popular', wardId: 'ward_02', createdAt: now, lastUsedAt: now },
    ];

    for (const location of sivagangaLocations) {
      await db.insert(schema.locations).values(location);
    }

    console.log(`📍 Seeded ${sivagangaLocations.length} popular Sivaganga District locations`);

    // Seeding Audit Logs
    const auditLogsData = [
      { id: 'log_001', userId: 'usr_officer1', action: 'ASSIGN_REPORT', entityType: 'reports', entityId: 'rpt_001', details: JSON.stringify({ assignedOfficerId: 'usr_officer1' }), createdAt: now - oneDay },
      { id: 'log_002', userId: 'usr_commissioner1', action: 'APPROVE_RECOMMENDATION', entityType: 'recommendations', entityId: 'rec_003', details: JSON.stringify({ approvedBy: 'usr_commissioner1' }), createdAt: now - oneHour * 12 },
    ];

    for (const log of auditLogsData) {
      await db.insert(schema.auditLogs).values(log);
    }

    console.log('🏁 Database automatic initialization and seeding complete!');
  } catch (err) {
    console.error('❌ Database automatic seeding failed:', err);
  }
}
