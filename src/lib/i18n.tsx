"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Language = "en" | "ta";

const STORAGE_KEY = "sakihai_lang";

export const translations = {
  en: {
    // Brand & Common
    brand_name: "CIVICSAFE",
    brand_tagline: "Civic Safety & Reporting",
    switch_to_tamil: "Switch to Tamil",
    switch_to_english: "Switch to English",
    loading: "Loading...",
    get_started: "Get Started",
    back: "Back",
    submit: "Submit",
    cancel: "Cancel",
    close: "Close",
    pts: "pts",

    // Navbar
    nav_home: "Home",
    nav_my_reports: "My Reports",
    nav_reports: "Reports",
    nav_report_issue: "Report Issue",
    nav_submit_idea: "Submit Idea",
    nav_rewards: "Rewards",
    nav_dashboard: "Dashboard",
    nav_reports_queue: "Reports Queue",
    nav_recommendations: "Recommendations",
    nav_demo_login: "Demo Login",
    nav_instant_demo_roles: "Instant Demo Roles",
    nav_citizen_profile: "Citizen / Commuter Profile",
    nav_officer_profile: "Ward Officer (Sivaganga)",
    nav_sign_in: "Sign In",
    nav_role_officer: "Ward Officer",
    nav_role_citizen: "Citizen",
    nav_switch_role: "Switch Demo Role",
    nav_switch_account: "Switch Account / Login",
    nav_logout: "Logout",
    nav_citizen_demo: "Citizen Demo",
    nav_officer_demo: "Officer Demo",
    nav_switch_to_citizen: "Switch to Citizen",
    nav_switch_to_officer: "Switch to Officer",

    // Footer
    footer_text:
      "Hackathon Prototype · Sivaganga District Civic Safety Pilot 2026 · All data is synthetic for demonstration",

    // Home Page
    greeting_morning: "Good Morning",
    greeting_afternoon: "Good Afternoon",
    greeting_evening: "Good Evening",
    home_hero_title: "Make Streets Safer Together",
    home_hero_desc:
      "Report street hazards, submit infrastructure improvement ideas, track resolution progress, and earn rewards across Sivaganga District.",
    home_stat_safety_index: "Safety Index",
    home_stat_city_avg: "District Average",
    home_stat_active_reports: "Active Reports",
    home_stat_in_your_area: "In your area",
    home_stat_resolved_week: "Resolved This Week",
    home_stat_from_last_week: "+23% from last week",
    home_stat_avg_resolution: "Avg. Resolution",
    home_stat_days_to_resolve: "Days to resolve",
    home_quick_actions: "Quick Actions",
    home_qa_reports_desc:
      "Follow the status of your submitted reports and see resolution progress.",
    home_qa_report_new_desc:
      "Report broken streetlights, damaged footpaths, missing ramps, and other hazards.",
    home_qa_idea_desc:
      "Propose lighting, CCTV, ramp, or bus shelter improvements for your area.",
    home_qa_rewards_desc:
      "Track points earned from verified reports and redeem traffic challan discounts.",

    // Reports List
    reports_title: "My Reports",
    reports_subtitle:
      "Track status updates and resolution progress of reported issues.",
    reports_new_btn: "New Report",
    reports_none_title: "No Reports Found",
    reports_none_desc: "Report issues to help improve district infrastructure.",
    reports_reported_label: "Reported:",
    reports_last_active_label: "Last Active:",
    reports_ideas_title: "Submit Infrastructure Ideas",
    reports_ideas_desc:
      "Have ideas for improving safety and accessibility? Submit your recommendations directly to authorities and earn 1000 points for each approved idea!",
    reports_chip_lights: "Streetlight improvements",
    reports_chip_footpath: "Footpath repairs",
    reports_chip_ramps: "Accessibility ramps",
    reports_chip_points: "1000 points per approval",

    // Categories & Statuses
    cat_broken_streetlight: "Broken Streetlight",
    cat_damaged_footpath: "Damaged Footpath",
    cat_missing_ramp: "Missing Ramp",
    cat_unsafe_crossing: "Unsafe Crossing",
    cat_poor_drainage: "Poor Drainage",
    cat_harassment_report: "Harassment",
    cat_obstruction: "Obstruction",
    cat_illegal_parking: "Illegal Parking",
    cat_animal_hazard: "Stray Animal Hazard",
    cat_pothole: "Pothole / Road Damage",
    cat_flooding: "Flooding / Waterlogging",
    cat_blocked_path: "Blocked Path",
    cat_other: "Other Incident",
    status_submitted: "Submitted",
    status_verified: "Verified",
    status_acknowledged: "Acknowledged",
    status_assigned: "Assigned",
    status_in_progress: "In Progress",
    status_resolved: "Resolved",
    status_rejected: "Rejected",
    status_reopened: "Reopened",
    sev_critical: "Critical",
    sev_high: "High",
    sev_medium: "Medium",
    sev_low: "Low",

    // New Report Page
    new_report_title: "Report an Issue",
    new_report_subtitle:
      "Help improve safety and accessibility by reporting infrastructure issues.",
    new_report_step_cat: "Category",
    new_report_step_details: "Details",
    new_report_step_review: "Review",
    new_report_select_cat: "Select Issue Category",
    new_report_select_urg: "Select Urgency Level",
    new_report_continue_details: "Continue to Details",
    new_report_field_title: "Title *",
    new_report_field_title_ph: "e.g. Streetlight out near Sivaganga Bus Stand",
    new_report_field_desc: "Detailed Description *",
    new_report_field_desc_ph:
      "Describe the issue in detail. e.g. Specify exact landmarks, lighting condition at night, or accessibility blockage.",
    new_report_location_pin: "Location Pin",
    new_report_location_locked: "Location Pin Locked",
    new_report_location_editing: "Drag pin or tap map to set your exact location",
    new_report_edit_pin: "Edit Location Pin",
    new_report_lock_pin: "Set & Lock Location",
    new_report_use_gps: "Use My GPS",
    new_report_locating: "Locating...",
    new_report_search_place: "Search Sivaganga area or landmark...",
    new_report_coords_label: "Coordinates",
    new_report_photo_ev: "Photo Evidence *",
    new_report_ai_title: "AI Image Verification",
    new_report_ai_analyzing: "Analyzing image against title & description...",
    new_report_ai_matched: "Verified Match",
    new_report_ai_uncertain: "Uncertain Match",
    new_report_ai_false: "False Report / Mismatch",
    new_report_ai_recheck: "Re-Analyze Image",
    new_report_ai_reupload: "Re-upload Photo",
    new_report_ai_require_photo: "Please upload at least 1 clear hazard photo to verify and continue.",
    new_report_ai_blocked_hint: "Mismatch / false-report score is above 50%. Re-upload a clear photo of the issue or update your title, description, or category.",
    new_report_anon_toggle: "Submit Anonymously",
    new_report_anon_desc: "Hide your name from public view",
    new_report_continue_review: "Continue to Review",
    new_report_review_title: "Review Your Report",
    new_report_submitting_notice:
      "You are submitting this issue to Sivaganga District Administration. It will update the digital safety indicators for the area.",
    new_report_submit_btn: "Submit Report",
    new_report_submitting: "Submitting...",
    new_report_success_title: "Report Submitted Successfully",
    new_report_success_desc:
      "Your report has been submitted to the Sivaganga District Operations system. It will be assigned to an officer shortly.",
    new_report_tracking_id: "Report Tracking ID",
    new_report_tracking_hint: 'Use this ID to track updates in "My Reports"',
    new_report_view_btn: "View My Reports",
    new_report_another_btn: "Submit Another Report",

    // Submit Idea / Recommendations Page
    rec_new_title: "Submit Infrastructure Recommendation",
    rec_new_subtitle:
      "Have an idea to improve our district's safety and accessibility? Submit your infrastructure improvement recommendations directly to authorities.",
    rec_how_it_works: "How it works:",
    rec_step1: "Submit your infrastructure improvement idea",
    rec_step2: "Ward officers review and prioritize recommendations",
    rec_step3: "Approved recommendations are forwarded for civic action",
    rec_step4:
      "You earn 1000 citizen points for each approved recommendation (vs 10 points for reports)",
    rec_history_title: "Your Recommendation History",
    rec_none: "No recommendations submitted yet. Submit your first idea below!",
    rec_field_title: "Recommendation Title *",
    rec_field_title_ph: "e.g., Install LED streetlights near Sivaganga Bus Stand",
    rec_field_type: "Recommendation Type *",
    rec_field_ward: "Area / Ward *",
    rec_field_priority: "Priority Level *",
    rec_field_desc: "Detailed Description *",
    rec_field_impact: "Expected Impact (Optional)",
    rec_field_location: "Specific Location / Landmark (Optional)",
    rec_submit_btn: "Submit Recommendation",

    // Rewards Page
    rewards_title: "Citizen Rewards Program",
    rewards_subtitle:
      "Earn points for verified safety reports and redeem them for traffic challan discounts",
    rewards_total_balance: "Total Points Balance",
    rewards_value_inr: "Value:",
    rewards_total_earned: "Total Earned",
    rewards_total_redeemed: "Total Redeemed",
    rewards_how_earn: "How to Earn",
    rewards_how_earn_desc: "10 points per verified report",
    rewards_how_redeem: "How to Redeem",
    rewards_how_redeem_desc: "1 point = ₹1 traffic fine discount",
    rewards_available: "Available Rewards",
    rewards_pending_title: "Expected Points from Pending Reports",
    rewards_pending_reports: "pending reports",
    rewards_expected_when_verified: "Expected points when verified:",
    rewards_potential: "Potential Rewards",
    rewards_recent_activity: "Recent Activity",
    rewards_about_title: "About Citizen Rewards Program",
    rewards_about_desc:
      "The Citizen Rewards Program incentivizes civic engagement by awarding points for verified safety reports. Each time your report is verified by authorities, you earn 10 points that can be redeemed for discounts on traffic challans through the official Tamil Nadu E-Challan system. 1 point equals ₹1 discount on traffic fines.",
    rewards_challan_cta_title: "Have traffic challan pending?",
    rewards_challan_cta_desc: "Use your points to get instant discount on fine payment",
    rewards_challan_cta_btn: "Check Challan Status",

    // Admin / Officer Pages
    admin_dashboard_title: "Commissioner & Officer Dashboard",
    admin_dashboard_subtitle:
      "Monitor civic safety reports, track resolution SLAs, and approve infrastructure interventions across Sivaganga District.",
    admin_tab_overview: "Overview",
    admin_tab_analytics: "Analytics & Trends",
    admin_tab_sdg: "SDG Impact",
    admin_reset_db: "Reset Demo Data",
    admin_total_reports: "Total Reports",
    admin_pending_res: "Pending Resolution",
    admin_resolved_reports: "Resolved Reports",
    admin_avg_res_time: "Avg. Resolution Time",
    admin_reports_queue_title: "Reports Queue",
    admin_reports_queue_desc:
      "Manage citizen reports, assign departments, and update resolution workflow.",
    admin_recs_title: "Proposed Interventions & Ideas",

    // Auth & SOS
    login_title: "Welcome Back",
    login_subtitle: "Sign in to access your CivicSafe dashboard",
    login_email: "Email Address",
    login_password: "Password",
    login_submit: "Sign In",
    login_no_account: "Don't have an account?",
    login_register_link: "Create Account",
    sos_button: "SOS",
    sos_title: "Emergency SOS",
    sos_subtitle: "Works Offline via Hardware GPS & GSM SMS",
  },
  ta: {
    // Brand & Common
    brand_name: "சிவிக் சேஃப்",
    brand_tagline: "குடிமைப் பாதுகாப்பு & புகார்",
    switch_to_tamil: "தமிழுக்கு மாற்றுக",
    switch_to_english: "ஆங்கிலத்திற்கு மாற்றுக",
    loading: "ஏற்றுகிறது...",
    get_started: "தொடங்கவும்",
    back: "பின்செல்",
    submit: "சமர்ப்பிக்கவும்",
    cancel: "ரத்து செய்",
    close: "மூடு",
    pts: "புள்ளிகள்",

    // Navbar
    nav_home: "முகப்பு",
    nav_my_reports: "எனது புகார்கள்",
    nav_reports: "புகார்கள்",
    nav_report_issue: "புகார் அளிக்க",
    nav_submit_idea: "யோசனை சமர்ப்பி",
    nav_rewards: "வெகுமதிகள்",
    nav_dashboard: "டாஷ்போர்டு",
    nav_reports_queue: "புகார்கள் வரிசை",
    nav_recommendations: "பரிந்துரைகள்",
    nav_demo_login: "டெமோ உள்நுழைவு",
    nav_instant_demo_roles: "உடனடி டெமோ பங்குகள்",
    nav_citizen_profile: "குடிமக்கள் / பயணிகள் சுயவிவரம்",
    nav_officer_profile: "வார்டு அதிகாரி (சிவகங்கை)",
    nav_sign_in: "உள்நுழைக",
    nav_role_officer: "வார்டு அதிகாரி",
    nav_role_citizen: "குடிமக்கள்",
    nav_switch_role: "டெமோ பங்கை மாற்றுக",
    nav_switch_account: "கணக்கு மாற்று / உள்நுழைக",
    nav_logout: "வெளியேறு",
    nav_citizen_demo: "குடிமக்கள் டெமோ",
    nav_officer_demo: "அதிகாரி டெமோ",
    nav_switch_to_citizen: "குடிமக்கள் நிலைக்கு மாறு",
    nav_switch_to_officer: "அதிகாரி நிலைக்கு மாறு",

    // Footer
    footer_text:
      "ஹேக்கத்தான் முன்மாதிரி · சிவகங்கை மாவட்ட குடிமைப் பாதுகாப்புத் திட்டம் 2026 · அனைத்து தரவுகளும் செயல்விளக்கத்திற்கானவை",

    // Home Page
    greeting_morning: "காலை வணக்கம்",
    greeting_afternoon: "மதிய வணக்கம்",
    greeting_evening: "மாலை வணக்கம்",
    home_hero_title: "வீதிகளைப் பாதுகாப்பானதாக மாற்றுவோம்",
    home_hero_desc:
      "சிவகங்கை மாவட்டம் முழுவதும் சாலை ஆபத்துகளைப் புகாரளிக்கவும், உள்கட்டமைப்பு மேம்பாட்டு யோசனைகளைச் சமர்ப்பிக்கவும், தீர்வு நிலையைக் கண்காணிக்கவும், வெகுமதிகளைப் பெறவும்.",
    home_stat_safety_index: "பாதுகாப்பு குறியீடு",
    home_stat_city_avg: "மாவட்ட சராசரி",
    home_stat_active_reports: "செயலில் உள்ள புகார்கள்",
    home_stat_in_your_area: "உங்கள் பகுதியில்",
    home_stat_resolved_week: "இந்த வாரம் தீர்க்கப்பட்டவை",
    home_stat_from_last_week: "கடந்த வாரத்தை விட +23%",
    home_stat_avg_resolution: "சராசரி தீர்வு நேரம்",
    home_stat_days_to_resolve: "தீர்க்க ஆகும் நாட்கள்",
    home_quick_actions: "விரைவுச் செயல்கள்",
    home_qa_reports_desc:
      "நீங்கள் சமர்ப்பித்த புகார்களின் நிலை மற்றும் தீர்வு முன்னேற்றத்தைக் காண்க.",
    home_qa_report_new_desc:
      "பழுதடைந்த தெருவிளக்குகள், சேதமடைந்த நடைபாதைகள் மற்றும் ஆபத்துகளைப் புகாரளிக்கவும்.",
    home_qa_idea_desc:
      "உங்கள் பகுதிக்கான தெருவிளக்கு, CCTV, சாய்வுதளம் அல்லது நிழற்கூரை யோசனைகளைப் பரிந்துரைக்கவும்.",
    home_qa_rewards_desc:
      "சரிபார்க்கப்பட்ட புகார்களால் பெற்ற புள்ளிகளைக் காண்க மற்றும் தள்ளுபடி பெறுக.",

    // Reports List
    reports_title: "எனது புகார்கள்",
    reports_subtitle:
      "புகாரளிக்கப்பட்ட பிரச்சனைகளின் நிலை மற்றும் தீர்வு முன்னேற்றத்தைக் கண்காணிக்கவும்.",
    reports_new_btn: "புதிய புகார்",
    reports_none_title: "புகார்கள் எதுவும் இல்லை",
    reports_none_desc: "மாவட்ட உள்கட்டமைப்பை மேம்படுத்த புகார்களைப் பதிவு செய்யவும்.",
    reports_reported_label: "புகார் தேதி:",
    reports_last_active_label: "கடைசி மாற்றம்:",
    reports_ideas_title: "உள்கட்டமைப்பு யோசனைகளைச் சமர்ப்பிக்கவும்",
    reports_ideas_desc:
      "பாதுகாப்பு மற்றும் அணுகலை மேம்படுத்த யோசனைகள் உள்ளதா? அதிகாரிகளுக்கு நேரடியாகப் பரிந்துரைகளை அனுப்பி, அங்கீகரிக்கப்படும் ஒவ்வொரு யோசனைக்கும் 1000 புள்ளிகள் பெறுங்கள்!",
    reports_chip_lights: "தெருவிளக்கு மேம்பாடு",
    reports_chip_footpath: "நடைபாதை சீரமைப்பு",
    reports_chip_ramps: "அணுகல் சாய்வுதளங்கள்",
    reports_chip_points: "ஒப்புதலுக்கு 1000 புள்ளிகள்",

    // Categories & Statuses
    cat_broken_streetlight: "பழுதடைந்த தெருவிளக்கு",
    cat_damaged_footpath: "சேதமடைந்த நடைபாதை",
    cat_missing_ramp: "சாய்வுதளம் இல்லாமை",
    cat_unsafe_crossing: "ஆபத்தான சாலை கடப்பு",
    cat_poor_drainage: "மோசமான வடிகால்",
    cat_harassment_report: "துன்புறுத்தல் புகார்",
    cat_obstruction: "பாதைத் தடை",
    cat_illegal_parking: "சட்டவிரோத வாகன நிறுத்தம்",
    cat_animal_hazard: "தெரு நாய் / விலங்கு ஆபத்து",
    cat_pothole: "குழி / சாலை சேதம்",
    cat_flooding: "வெள்ளம் / நீர் தேக்கம்",
    cat_blocked_path: "அடைக்கப்பட்ட பாதை",
    cat_other: "பிற சம்பவம்",
    status_submitted: "சமர்ப்பிக்கப்பட்டது",
    status_verified: "சரிபார்க்கப்பட்டது",
    status_acknowledged: "ஏற்றுக்கொள்ளப்பட்டது",
    status_assigned: "ஒதுக்கப்பட்டது",
    status_in_progress: "நடைபெறுகிறது",
    status_resolved: "தீர்க்கப்பட்டது",
    status_rejected: "நிராகரிக்கப்பட்டது",
    status_reopened: "மீண்டும் திறக்கப்பட்டது",
    sev_critical: "மிக அவசரம்",
    sev_high: "அதிகம்",
    sev_medium: "நடுத்தரம்",
    sev_low: "குறைவு",

    // New Report Page
    new_report_title: "புகார் அளிக்கவும்",
    new_report_subtitle:
      "உள்கட்டமைப்புப் பிரச்சனைகளைப் புகாரளித்து பாதுகாப்பையும் அணுகலையும் மேம்படுத்த உதவுங்கள்.",
    new_report_step_cat: "வகை",
    new_report_step_details: "விவரங்கள்",
    new_report_step_review: "சரிபார்ப்பு",
    new_report_select_cat: "பிரச்சனை வகையைத் தேர்ந்தெடுக்கவும்",
    new_report_select_urg: "அவசர நிலையைத் தேர்ந்தெடுக்கவும்",
    new_report_continue_details: "விவரங்களுக்குச் செல்லவும்",
    new_report_field_title: "தலைப்பு *",
    new_report_field_title_ph: "எ.கா. சிவகங்கை பேருந்து நிலையம் அருகே தெருவிளக்கு எரியவில்லை",
    new_report_field_desc: "விரிவான விளக்கம் *",
    new_report_field_desc_ph:
      "பிரச்சனையை விரிவாக விவரிக்கவும் (இடம், இரவு வெளிச்ச நிலை, நடைபாதை தடை போன்றவை).",
    new_report_location_pin: "இருப்பிடக் குறிப்பு",
    new_report_location_locked: "இருப்பிடம் பூட்டப்பட்டது",
    new_report_location_editing: "உங்கள் சரியான இடத்தை அமைக்க பின்னை இழுக்கவும் அல்லது வரைபடத்தில் தட்டவும்",
    new_report_edit_pin: "இருப்பிட பின்னைத் திருத்து",
    new_report_lock_pin: "இடத்தை அமைத்துப் பூட்டு",
    new_report_use_gps: "எனது GPS பயன்படுத்து",
    new_report_locating: "கண்டறிகிறது...",
    new_report_search_place: "சிவகங்கை பகுதி அல்லது அடையாளத்தைத் தேடுங்கள்...",
    new_report_coords_label: "ஆயத்தொலைவுகள்",
    new_report_photo_ev: "புகைப்பட ஆதாரம் *",
    new_report_ai_title: "AI புகைப்பட சரிபார்ப்பு",
    new_report_ai_analyzing: "தலைப்பு & விளக்கத்துடன் புகைப்படம் ஒப்பிடப்படுகிறது...",
    new_report_ai_matched: "சரியான பொருத்தம்",
    new_report_ai_uncertain: "நிச்சயமற்ற பொருத்தம்",
    new_report_ai_false: "தவறான புகார் / பொருந்தவில்லை",
    new_report_ai_recheck: "மீண்டும் பகுப்பாய்வு செய்க",
    new_report_ai_reupload: "புதிய புகைப்படம் பதிவேற்று",
    new_report_ai_require_photo: "தொடர குறைந்தது 1 தெளிவான புகைப்படத்தைப் பதிவேற்றவும்.",
    new_report_ai_blocked_hint: "பொருந்தாமை / தவறான புகார் மதிப்பெண் 50% க்கு மேல் உள்ளது. பொருத்தமான புகைப்படத்தை மீண்டும் பதிவேற்றவும் அல்லது தலைப்பு/விளக்கம்/வகையை மாற்றவும்.",
    new_report_anon_toggle: "பெயர் வெளியிடாமல் சமர்ப்பிக்கவும்",
    new_report_anon_desc: "பொது பார்வையில் உங்கள் பெயரை மறைக்கவும்",
    new_report_continue_review: "சரிபார்ப்புக்குச் செல்லவும்",
    new_report_review_title: "உங்கள் புகாரைச் சரிபார்க்கவும்",
    new_report_submitting_notice:
      "இந்தப் புகாரை சிவகங்கை மாவட்ட நிர்வாகத்திற்குச் சமர்ப்பிக்கிறீர்கள். இது இப்பகுதியின் பாதுகாப்புக் குறியீடுகளைப் புதுப்பிக்கும்.",
    new_report_submit_btn: "புகாரைச் சமர்ப்பி",
    new_report_submitting: "சமர்ப்பிக்கிறது...",
    new_report_success_title: "புகார் வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது",
    new_report_success_desc:
      "உங்கள் புகார் சிவகங்கை மாவட்ட செயல்பாட்டு அமைப்பில் பதிவு செய்யப்பட்டது. விரைவில் அதிகாரிக்கு ஒதுக்கப்படும்.",
    new_report_tracking_id: "புகார் கண்காணிப்பு எண்",
    new_report_tracking_hint: '"எனது புகார்கள்" பகுதியில் நிலையை அறிய இந்த எண்ணைப் பயன்படுத்தவும்',
    new_report_view_btn: "எனது புகார்களைக் காண்க",
    new_report_another_btn: "மற்றொரு புகார் அளிக்க",

    // Submit Idea / Recommendations Page
    rec_new_title: "உள்கட்டமைப்பு பரிந்துரை சமர்ப்பிக்கவும்",
    rec_new_subtitle:
      "நமது மாவட்டத்தின் பாதுகாப்பு மற்றும் அணுகலை மேம்படுத்த யோசனை உள்ளதா? அதிகாரிகளுக்கு நேரடியாகப் பரிந்துரைகளை அனுப்புங்கள்.",
    rec_how_it_works: "இது எவ்வாறு செயல்படுகிறது:",
    rec_step1: "உங்கள் உள்கட்டமைப்பு மேம்பாட்டு யோசனையைச் சமர்ப்பிக்கவும்",
    rec_step2: "வார்டு அதிகாரிகள் பரிந்துரைகளைப் பரிசீலித்து முன்னுரிமை அளிப்பார்கள்",
    rec_step3: "அங்கீகரிக்கப்பட்ட பரிந்துரைகள் செயல்பாட்டிற்கு அனுப்பப்படும்",
    rec_step4:
      "அங்கீகரிக்கப்படும் ஒவ்வொரு பரிந்துரைக்கும் 1000 குடிமக்கள் புள்ளிகள் பெறுவீர்கள் (புகாருக்கு 10 புள்ளிகள்)",
    rec_history_title: "உங்கள் பரிந்துரை வரலாறு",
    rec_none: "இதுவரை பரிந்துரைகள் எதுவும் இல்லை. கீழே உங்கள் முதல் யோசனையைச் சமர்ப்பிக்கவும்!",
    rec_field_title: "பரிந்துரை தலைப்பு *",
    rec_field_title_ph: "எ.கா., சிவகங்கை பேருந்து நிலையம் அருகே LED தெருவிளக்குகள் அமைக்கவும்",
    rec_field_type: "பரிந்துரை வகை *",
    rec_field_ward: "பகுதி / வார்டு *",
    rec_field_priority: "முன்னுரிமை நிலை *",
    rec_field_desc: "விரிவான விளக்கம் *",
    rec_field_impact: "எதிர்பார்க்கப்படும் தாக்கம் (விருப்பம்)",
    rec_field_location: "குறிப்பிட்ட இடம் / அடையாளம் (விருப்பம்)",
    rec_submit_btn: "பரிந்துரையைச் சமர்ப்பி",

    // Rewards Page
    rewards_title: "குடிமக்கள் வெகுமதித் திட்டம்",
    rewards_subtitle:
      "சரிபார்க்கப்பட்ட பாதுகாப்புப் புகார்களுக்குப் புள்ளிகள் பெற்று போக்குவரத்து அபராதத் தள்ளுபடிக்குப் பயன்படுத்துங்கள்",
    rewards_total_balance: "மொத்த புள்ளிகள் இருப்பு",
    rewards_value_inr: "மதிப்பு:",
    rewards_total_earned: "மொத்தம் பெற்றவை",
    rewards_total_redeemed: "பயன்படுத்தியவை",
    rewards_how_earn: "புள்ளிகள் பெறுவது எப்படி",
    rewards_how_earn_desc: "சரிபார்க்கப்பட்ட ஒரு புகாருக்கு 10 புள்ளிகள்",
    rewards_how_redeem: "பயன்படுத்துவது எப்படி",
    rewards_how_redeem_desc: "1 புள்ளி = ₹1 போக்குவரத்து அபராதத் தள்ளுபடி",
    rewards_available: "கிடைக்கும் வெகுமதிகள்",
    rewards_pending_title: "நிலுவையிலுள்ள புகார்களிலிருந்து எதிர்பார்க்கப்படும் புள்ளிகள்",
    rewards_pending_reports: "நிலுவை புகார்கள்",
    rewards_expected_when_verified: "சரிபார்க்கப்படும்போது கிடைக்கும் புள்ளிகள்:",
    rewards_potential: "எதிர்பார்க்கப்படும் வெகுமதிகள்",
    rewards_recent_activity: "சமீபத்திய செயல்பாடுகள்",
    rewards_about_title: "குடிமக்கள் வெகுமதித் திட்டம் பற்றி",
    rewards_about_desc:
      "குடிமக்கள் வெகுமதித் திட்டம் சரிபார்க்கப்பட்ட பாதுகாப்புப் புகார்களுக்குப் புள்ளிகள் வழங்கி பொதுமக்கள் பங்கேற்பை ஊக்குவிக்கிறது. உங்கள் புகார் அதிகாரிகளால் சரிபார்க்கப்படும்போது 10 புள்ளிகள் கிடைக்கும்; தமிழ்நாடு இ-சலான் மூலம் அபராதத் தள்ளுபடிக்கு 1 புள்ளி = ₹1 எனப் பயன்படுத்தலாம்.",
    rewards_challan_cta_title: "போக்குவரத்து அபராதம் (Challan) நிலுவையில் உள்ளதா?",
    rewards_challan_cta_desc: "அபராதத் தொகையில் உடனடித் தள்ளுபடி பெற உங்கள் புள்ளிகளைப் பயன்படுத்துங்கள்",
    rewards_challan_cta_btn: "சலான் நிலையைச் சரிபார்க்கவும்",

    // Admin / Officer Pages
    admin_dashboard_title: "ஆணையர் மற்றும் அதிகாரி டாஷ்போர்டு",
    admin_dashboard_subtitle:
      "சிவகங்கை மாவட்டம் முழுவதும் பாதுகாப்புப் புகார்கள், தீர்வு காலக்கெடு மற்றும் உள்கட்டமைப்புப் பரிந்துரைகளைக் கண்காணிக்கவும்.",
    admin_tab_overview: "மேலோட்டம்",
    admin_tab_analytics: "பகுப்பாய்வு & போக்குகள்",
    admin_tab_sdg: "SDG தாக்கம்",
    admin_reset_db: "டெமோ தரவை மீட்டமை",
    admin_total_reports: "மொத்த புகார்கள்",
    admin_pending_res: "நிலுவையில் உள்ளவை",
    admin_resolved_reports: "தீர்க்கப்பட்ட புகார்கள்",
    admin_avg_res_time: "சராசரி தீர்வு நேரம்",
    admin_reports_queue_title: "புகார்கள் வரிசை",
    admin_reports_queue_desc:
      "குடிமக்கள் புகார்களை நிர்வகிக்கவும், துறைகளை ஒதுக்கவும், தீர்வு நிலையைப் புதுப்பிக்கவும்.",
    admin_recs_title: "பரிந்துரைக்கப்பட்ட நடவடிக்கைகள் & யோசனைகள்",

    // Auth & SOS
    login_title: "மீண்டும் வருக",
    login_subtitle: "உங்கள் சிவிக் சேஃப் டாஷ்போர்டை அணுக உள்நுழையவும்",
    login_email: "மின்னஞ்சல் முகவரி",
    login_password: "கடவுச்சொல்",
    login_submit: "உள்நுழைக",
    login_no_account: "கணக்கு இல்லையா?",
    login_register_link: "கணக்கு உருவாக்குக",
    sos_button: "SOS",
    sos_title: "அவசர SOS",
    sos_subtitle: "இணையம் இல்லாமல் GPS & SMS மூலம் செயல்படும்",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ta" || saved === "en") {
        setLangState(saved);
        if (typeof document !== "undefined") {
          document.documentElement.lang = saved;
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = nextLang;
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "ta" : "en");
  }, [lang, setLang]);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[lang][key] ?? translations.en[key] ?? key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
