import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// ==================== Wards ====================
export const wards = sqliteTable('wards', {
  id: text('id').primaryKey(), // e.g., 'ward_01'
  name: text('name').notNull(),
  zone: text('zone'),
  population: integer('population'),
  area: real('area'), // sq km
  safetyIndex: real('safety_index'), // 0-100
  accessibilityIndex: real('accessibility_index'), // 0-100
  infrastructureIndex: real('infrastructure_index'), // 0-100
  lightingCoverage: real('lighting_coverage'), // percentage
  cctvCoverage: real('cctv_coverage'), // percentage
  geometry: text('geometry'), // GeoJSON string
  createdAt: integer('created_at').notNull(),
});

// ==================== Departments ====================
export const departments = sqliteTable('departments', {
  id: text('id').primaryKey(), // e.g., 'dept_eng'
  name: text('name').notNull(),
  description: text('description'),
  headName: text('head_name'),
  contactEmail: text('contact_email'),
  contactPhone: text('contact_phone'),
  createdAt: integer('created_at').notNull(),
});

// ==================== Users ====================
export const users = sqliteTable('users', {
  id: text('id').primaryKey(), // 'usr_' prefix + nanoid/random
  name: text('name').notNull(),
  email: text('email').unique().notNull(),
  phone: text('phone'),
  role: text('role').notNull(), // 'citizen' | 'officer' | 'commissioner' | 'admin'
  avatarUrl: text('avatar_url'),
  wardId: text('ward_id').references(() => wards.id),
  departmentId: text('department_id').references(() => departments.id),
  mobilityProfile: text('mobility_profile').default('standard'), // 'standard' | 'wheelchair' | 'stroller' | 'senior' | 'night_travel'
  accessibilityPreferences: text('accessibility_preferences'), // JSON string
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

// ==================== Facilities & Assets ====================
export const facilities = sqliteTable('facilities', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'police_station' | 'hospital' | 'bus_stop' | 'public_toilet' | 'cctv' | 'streetlight' | 'emergency_point' | 'safe_space'
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  wardId: text('ward_id').references(() => wards.id),
  address: text('address'),
  operatingHours: text('operating_hours'),
  isAccessible: integer('is_accessible').default(0), // boolean (0 or 1)
  hasRamp: integer('has_ramp').default(0),
  hasAccessibleToilet: integer('has_accessible_toilet').default(0),
  phone: text('phone'),
  status: text('status').default('active'), // 'active' | 'inactive' | 'under_maintenance'
  lastVerified: integer('last_verified'),
  dataSource: text('data_source').default('synthetic'), // 'synthetic' | 'verified' | 'reported'
  createdAt: integer('created_at').notNull(),
});

// ==================== Road Segments ====================
export const roadSegments = sqliteTable('road_segments', {
  id: text('id').primaryKey(), // 'seg_' prefix
  name: text('name').notNull(),
  wardId: text('ward_id').references(() => wards.id),
  startLat: real('start_lat').notNull(),
  startLng: real('start_lng').notNull(),
  endLat: real('end_lat').notNull(),
  endLng: real('end_lng').notNull(),
  geometry: text('geometry').notNull(), // GeoJSON LineString
  lengthMeters: real('length_meters'),
  lightingScore: integer('lighting_score').default(0), // 0-100
  footpathQuality: integer('footpath_quality').default(0), // 0-100
  cctvCoverage: integer('cctv_coverage').default(0), // 0-100
  crowdDensity: integer('crowd_density').default(0), // 0-100
  policeProximity: integer('police_proximity').default(0), // 0-100
  hospitalProximity: integer('hospital_proximity').default(0), // 0-100
  womenActivityScore: integer('women_activity_score').default(0), // 0-100
  trafficComplexity: integer('traffic_complexity').default(0), // 0-100
  overallSafetyScore: integer('overall_safety_score').default(0), // 0-100
  accessibilityScore: integer('accessibility_score').default(0), // 0-100
  hasStairs: integer('has_stairs').default(0), // boolean
  hasRamp: integer('has_ramp').default(0), // boolean
  footpathWidth: real('footpath_width'), // in meters
  surfaceCondition: text('surface_condition').default('good'), // 'good' | 'fair' | 'poor' | 'impassable'
  nightSafetyScore: integer('night_safety_score').default(0), // 0-100
  lastObserved: integer('last_observed'),
  observationConfidence: text('observation_confidence').default('medium'), // 'high' | 'medium' | 'low'
  dataSource: text('data_source').default('synthetic'), // 'synthetic' | 'surveyed' | 'reported'
  createdAt: integer('created_at').notNull(),
});

// ==================== Routes ====================
export const routes = sqliteTable('routes', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  originName: text('origin_name'),
  destinationName: text('destination_name'),
  originLat: real('origin_lat').notNull(),
  originLng: real('origin_lng').notNull(),
  destinationLat: real('destination_lat').notNull(),
  destinationLng: real('destination_lng').notNull(),
  geometry: text('geometry').notNull(), // GeoJSON
  distanceMeters: real('distance_meters').notNull(),
  estimatedMinutes: real('estimated_minutes').notNull(),
  estimatedCost: real('estimated_cost').notNull(),
  overallSafetyScore: real('overall_safety_score').notNull(),
  accessibilityScore: real('accessibility_score').notNull(),
  nightSafetyScore: real('night_safety_score').notNull(),
  confidenceLevel: text('confidence_level').default('medium'), // 'high' | 'medium' | 'low'
  routeType: text('route_type').notNull(), // 'safest' | 'fastest' | 'cheapest' | 'accessible' | 'women_friendly'
  segmentIds: text('segment_ids'), // JSON array of segment IDs
  explanation: text('explanation'),
  topPositiveFactors: text('top_positive_factors'), // JSON array of strings
  topRisks: text('top_risks'), // JSON array of strings
  dataLimitations: text('data_limitations'), // JSON array of strings
  rulesetVersion: text('ruleset_version').default('v1.0'),
  createdAt: integer('created_at').notNull(),
});

// ==================== Reports ====================
export const reports = sqliteTable('reports', {
  id: text('id').primaryKey(), // 'rpt_' prefix + unique code
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(), // 'broken_streetlight' | 'damaged_footpath' | 'missing_ramp' | 'unsafe_crossing' | 'poor_drainage' | 'harassment_report' | 'obstruction' | 'other'
  severity: text('severity').notNull(), // 'critical' | 'high' | 'medium' | 'low'
  status: text('status').default('submitted').notNull(), // 'submitted' | 'verified' | 'acknowledged' | 'assigned' | 'in_progress' | 'resolved' | 'rejected' | 'reopened'
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  wardId: text('ward_id').references(() => wards.id),
  reporterId: text('reporter_id').references(() => users.id),
  isAnonymous: integer('is_anonymous').default(0).notNull(), // boolean
  assignedOfficerId: text('assigned_officer_id').references(() => users.id),
  departmentId: text('department_id').references(() => departments.id),
  mediaUrls: text('media_urls'), // JSON array of string URLs
  duplicateOfId: text('duplicate_of_id'), // self-reference if duplicate
  rejectionReason: text('rejection_reason'),
  resolutionEvidence: text('resolution_evidence'), // text or image link
  resolutionNotes: text('resolution_notes'),
  citizenFeedback: text('citizen_feedback'),
  citizenRating: integer('citizen_rating'), // 1-5
  slaDeadline: integer('sla_deadline'),
  acknowledgedAt: integer('acknowledged_at'),
  assignedAt: integer('assigned_at'),
  resolvedAt: integer('resolved_at'),
  reopenedAt: integer('reopened_at'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

// ==================== Report Status History ====================
export const reportStatusHistory = sqliteTable('report_status_history', {
  id: text('id').primaryKey(),
  reportId: text('report_id').references(() => reports.id).notNull(),
  fromStatus: text('from_status'),
  toStatus: text('to_status').notNull(),
  changedBy: text('changed_by').references(() => users.id).notNull(),
  notes: text('notes'),
  createdAt: integer('created_at').notNull(),
});

// ==================== Recommendations ====================
export const recommendations = sqliteTable('recommendations', {
  id: text('id').primaryKey(), // 'rec_' prefix
  title: text('title').notNull(),
  description: text('description').notNull(),
  type: text('type').notNull(), // 'streetlight_repair' | 'footpath_repair' | 'ramp_installation' | 'crossing_improvement' | 'cctv_installation' | 'patrol_increase' | 'bus_stop_improvement' | 'drainage_fix'
  wardId: text('ward_id').references(() => wards.id).notNull(),
  priority: text('priority').notNull(), // 'critical' | 'high' | 'medium' | 'low'
  status: text('status').default('proposed').notNull(), // 'proposed' | 'approved' | 'in_progress' | 'completed' | 'rejected'
  reporterId: text('reporter_id').references(() => users.id),
  costBandLow: real('cost_band_low'),
  costBandHigh: real('cost_band_high'),
  expectedImpact: text('expected_impact'),
  confidence: text('confidence').default('medium'), // 'high' | 'medium' | 'low'
  affectedUsers: integer('affected_users'),
  supportingReportIds: text('supporting_report_ids'), // JSON array of report IDs
  evidenceSummary: text('evidence_summary'),
  approvedBy: text('approved_by').references(() => users.id),
  approvedAt: integer('approved_at'),
  completedAt: integer('completed_at'),
  baselineMeasure: text('baseline_measure'),
  followupMeasure: text('followup_measure'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

// ==================== Audit Logs ====================
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  details: text('details'), // JSON string
  ipAddress: text('ip_address'),
  createdAt: integer('created_at').notNull(),
});

// ==================== Locations ====================
export const locations = sqliteTable('locations', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address'),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  type: text('type').default('popular'), // 'popular' | 'user_saved' | 'landmark' | 'searched'
  visitCount: integer('visit_count').default(0),
  wardId: text('ward_id').references(() => wards.id),
  createdAt: integer('created_at').notNull(),
  lastUsedAt: integer('last_used_at'),
});

// ==================== Route Cache ====================
export const routeCache = sqliteTable('route_cache', {
  id: text('id').primaryKey(),
  fromLat: real('from_lat').notNull(),
  fromLng: real('from_lng').notNull(),
  toLat: real('to_lat').notNull(),
  toLng: real('to_lng').notNull(),
  profile: text('profile').notNull(), // 'standard' | 'wheelchair' | 'stroller' | 'senior' | 'night_travel'
  geometry: text('geometry').notNull(), // GeoJSON
  distance: real('distance').notNull(),
  duration: real('duration').notNull(),
  safetyScore: real('safety_score'),
  accessibilityScore: real('accessibility_score'),
  createdAt: integer('created_at').notNull(),
  expiresAt: integer('expires_at').notNull(),
});

// ==================== User Points ====================
export const userPoints = sqliteTable('user_points', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  balance: integer('balance').default(0).notNull(), // Current points balance
  totalEarned: integer('total_earned').default(0).notNull(), // Total points earned
  totalRedeemed: integer('total_redeemed').default(0).notNull(), // Total points redeemed
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

// ==================== Points Transactions ====================
export const pointsTransactions = sqliteTable('points_transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(), // 'earned' | 'redeemed' | 'bonus' | 'penalty'
  points: integer('points').notNull(), // Positive for earned, negative for redeemed
  description: text('description').notNull(),
  sourceType: text('source_type').notNull(), // 'report_verified' | 'challan_redemption' | 'admin_bonus' | 'system_adjustment'
  sourceId: text('source_id'), // Reference to report_id, challan_id, etc.
  balanceAfter: integer('balance_after').notNull(), // Balance after transaction
  createdAt: integer('created_at').notNull(),
});

// ==================== Traffic Challan Redemptions ====================
export const challanRedemptions = sqliteTable('challan_redemptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  challanNumber: text('challan_number').notNull(),
  vehicleNumber: text('vehicle_number').notNull(),
  originalAmount: real('original_amount').notNull(), // Original fine amount in INR
  pointsUsed: integer('points_used').notNull(), // Points redeemed
  discountAmount: real('discount_amount').notNull(), // Discount amount (equal to points used)
  finalAmount: real('final_amount').notNull(), // Amount after discount
  status: text('status').default('pending').notNull(), // 'pending' | 'completed' | 'failed' | 'refunded'
  transactionId: text('transaction_id'), // Government payment gateway reference
  governmentReference: text('government_reference'), // Official TN government reference
  paymentGatewayResponse: text('payment_gateway_response'), // JSON response from payment gateway
  createdAt: integer('created_at').notNull(),
  completedAt: integer('completed_at'),
});

// ==================== SOS Alerts ====================
export const sosAlerts = sqliteTable('sos_alerts', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  status: text('status').default('active').notNull(), // 'active' | 'responding' | 'resolved' | 'false_alarm'
  urgency: text('urgency').notNull(), // 'low' | 'medium' | 'high' | 'critical'
  type: text('type').notNull(), // 'harassment' | 'medical' | 'accident' | 'theft' | 'other'
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  accuracy: real('accuracy'), // Location accuracy in meters
  address: text('address'), // Reverse geocoded address
  description: text('description'), // Additional details from user
  mobileNumber: text('mobile_number'), // User's registered mobile
  officerId: text('officer_id').references(() => users.id), // Assigned officer
  responseNotes: text('response_notes'), // Officer's response notes
  resolvedAt: integer('resolved_at'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});
