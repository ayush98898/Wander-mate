/*
 * Daily guides for the Journal. Each guide is its own file in src/content/guides,
 * carries a `published` date and goes live on that day (see journal.ts).
 *
 * This file is generated: add a guide file, then run
 *   python3 scripts/journal-register.py
 * The guides in src/content/guides set the standard for depth and shape.
 */

import type { Post } from "@/lib/journal";
import g_abu_simbel_sun_festival_temples_guide from "@/content/guides/abu-simbel-sun-festival-temples-guide";
import g_acropolis_tickets_athens_guide from "@/content/guides/acropolis-tickets-athens-guide";
import g_adalaj_stepwell_modhera_sun_temple_guide from "@/content/guides/adalaj-stepwell-modhera-sun-temple-guide";
import g_ajanta_ellora_caves_guide from "@/content/guides/ajanta-ellora-caves-guide";
import g_amber_fort_jaipur_guide from "@/content/guides/amber-fort-jaipur-guide";
import g_angkor_wat_sunrise_tickets_guide from "@/content/guides/angkor-wat-sunrise-tickets-guide";
import g_bayon_ta_prohm_angkor_thom_guide from "@/content/guides/bayon-ta-prohm-angkor-thom-guide";
import g_best_time_to_visit_varanasi from "@/content/guides/best-time-to-visit-varanasi";
import g_bhaktapur_durbar_square_nyatapola_guide from "@/content/guides/bhaktapur-durbar-square-nyatapola-guide";
import g_bhutan_black_necked_crane_festival_2026 from "@/content/guides/bhutan-black-necked-crane-festival-2026";
import g_bibi_ka_maqbara_daulatabad_fort_guide from "@/content/guides/bibi-ka-maqbara-daulatabad-fort-guide";
import g_bodh_gaya_mahabodhi_temple_guide from "@/content/guides/bodh-gaya-mahabodhi-temple-guide";
import g_borobudur_temple_climb_tickets_guide from "@/content/guides/borobudur-temple-climb-tickets-guide";
import g_braj_holi_2027_barsana_vrindavan_guide from "@/content/guides/braj-holi-2027-barsana-vrindavan-guide";
import g_buddha_last_journey_vaishali_kushinagar_lumbini_guide from "@/content/guides/buddha-last-journey-vaishali-kushinagar-lumbini-guide";
import g_bukhara_travel_guide from "@/content/guides/bukhara-travel-guide";
import g_buying_banarasi_silk_saree_varanasi from "@/content/guides/buying-banarasi-silk-saree-varanasi";
import g_cappadocia_balloons_goreme_rock_churches_guide from "@/content/guides/cappadocia-balloons-goreme-rock-churches-guide";
import g_chefchaouen_blue_city_morocco_guide from "@/content/guides/chefchaouen-blue-city-morocco-guide";
import g_chhath_puja_varanasi_2026 from "@/content/guides/chhath-puja-varanasi-2026";
import g_chiang_mai_temples_doi_suthep_guide from "@/content/guides/chiang-mai-temples-doi-suthep-guide";
import g_chittorgarh_fort_vijay_stambh_guide from "@/content/guides/chittorgarh-fort-vijay-stambh-guide";
import g_colosseum_tickets_rome_guide from "@/content/guides/colosseum-tickets-rome-guide";
import g_cusco_travel_guide from "@/content/guides/cusco-travel-guide";
import g_delphi_oracle_sanctuary_apollo_guide from "@/content/guides/delphi-oracle-sanctuary-apollo-guide";
import g_dev_deepawali_2026_varanasi_guide from "@/content/guides/dev-deepawali-2026-varanasi-guide";
import g_diwali_in_varanasi_2026 from "@/content/guides/diwali-in-varanasi-2026";
import g_durga_puja_kolkata_2026_guide from "@/content/guides/durga-puja-kolkata-2026-guide";
import g_fatehpur_sikri_guide from "@/content/guides/fatehpur-sikri-guide";
import g_fes_medina_guide from "@/content/guides/fes-medina-guide";
import g_florence_duomo_brunelleschi_dome_climb_guide from "@/content/guides/florence-duomo-brunelleschi-dome-climb-guide";
import g_fontainhas_panaji_latin_quarter_guide from "@/content/guides/fontainhas-panaji-latin-quarter-guide";
import g_galle_fort_ramparts_walk_sri_lanka_guide from "@/content/guides/galle-fort-ramparts-walk-sri-lanka-guide";
import g_ganga_aarti_timings_varanasi from "@/content/guides/ganga-aarti-timings-varanasi";
import g_golden_temple_amritsar_guide from "@/content/guides/golden-temple-amritsar-guide";
import g_grand_egyptian_museum_guide from "@/content/guides/grand-egyptian-museum-guide";
import g_grand_palace_bangkok_guide from "@/content/guides/grand-palace-bangkok-guide";
import g_gwalior_fort_man_mandir_guide from "@/content/guides/gwalior-fort-man-mandir-guide";
import g_hampi_travel_guide from "@/content/guides/hampi-travel-guide";
import g_hooghly_ferry_dakshineswar_belur_math_guide from "@/content/guides/hooghly-ferry-dakshineswar-belur-math-guide";
import g_how_many_days_in_varanasi from "@/content/guides/how-many-days-in-varanasi";
import g_how_to_reach_varanasi from "@/content/guides/how-to-reach-varanasi";
import g_humayuns_tomb_delhi_guide from "@/content/guides/humayuns-tomb-delhi-guide";
import g_istanbul_hagia_sophia_blue_mosque_guide from "@/content/guides/istanbul-hagia-sophia-blue-mosque-guide";
import g_jerash_roman_city_jordan_guide from "@/content/guides/jerash-roman-city-jordan-guide";
import g_kandy_temple_of_the_tooth_guide from "@/content/guides/kandy-temple-of-the-tooth-guide";
import g_kashi_banaras_varanasi_names_explained from "@/content/guides/kashi-banaras-varanasi-names-explained";
import g_kashi_vishwanath_darshan_guide from "@/content/guides/kashi-vishwanath-darshan-guide";
import g_kerala_backwaters_houseboat_guide from "@/content/guides/kerala-backwaters-houseboat-guide";
import g_khajuraho_temples_guide from "@/content/guides/khajuraho-temples-guide";
import g_khiva_itchan_kala_walled_city_guide from "@/content/guides/khiva-itchan-kala-walled-city-guide";
import g_kinkakuji_golden_pavilion_ryoanji_kyoto_guide from "@/content/guides/kinkakuji-golden-pavilion-ryoanji-kyoto-guide";
import g_konark_sun_temple_guide from "@/content/guides/konark-sun-temple-guide";
import g_kyoto_autumn_leaves_guide from "@/content/guides/kyoto-autumn-leaves-guide";
import g_kyoto_new_year_temple_bells_hatsumode_guide from "@/content/guides/kyoto-new-year-temple-bells-hatsumode-guide";
import g_ladakh_monasteries_thiksey_hemis_alchi_guide from "@/content/guides/ladakh-monasteries-thiksey-hemis-alchi-guide";
import g_lake_titicaca_uros_taquile_islands_guide from "@/content/guides/lake-titicaca-uros-taquile-islands-guide";
import g_loy_krathong_yi_peng_2026_guide from "@/content/guides/loy-krathong-yi-peng-2026-guide";
import g_luxor_valley_of_the_kings_karnak_guide from "@/content/guides/luxor-valley-of-the-kings-karnak-guide";
import g_machu_picchu_tickets_circuits_guide from "@/content/guides/machu-picchu-tickets-circuits-guide";
import g_mahabalipuram_shore_temple_arjunas_penance_guide from "@/content/guides/mahabalipuram-shore-temple-arjunas-penance-guide";
import g_manikarnika_ghat_what_to_know from "@/content/guides/manikarnika-ghat-what-to-know";
import g_marrakech_to_merzouga_sahara_guide from "@/content/guides/marrakech-to-merzouga-sahara-guide";
import g_mathura_vishram_ghat_yamuna_aarti_guide from "@/content/guides/mathura-vishram-ghat-yamuna-aarti-guide";
import g_meteora_monasteries_visiting_guide from "@/content/guides/meteora-monasteries-visiting-guide";
import g_mukteswar_temple_old_bhubaneswar_guide from "@/content/guides/mukteswar-temple-old-bhubaneswar-guide";
import g_nubra_valley_khardung_la_diskit_hunder_guide from "@/content/guides/nubra-valley-khardung-la-diskit-hunder-guide";
import g_old_delhi_red_fort_jama_masjid_guide from "@/content/guides/old-delhi-red-fort-jama-masjid-guide";
import g_pashupatinath_boudhanath_kathmandu_guide from "@/content/guides/pashupatinath-boudhanath-kathmandu-guide";
import g_pattadakal_temples_chalukya_guide from "@/content/guides/pattadakal-temples-chalukya-guide";
import g_petra_tickets_jordan_pass_guide from "@/content/guides/petra-tickets-jordan-pass-guide";
import g_prayagraj_sangam_from_varanasi from "@/content/guides/prayagraj-sangam-from-varanasi";
import g_pushkar_fair_2026_guide from "@/content/guides/pushkar-fair-2026-guide";
import g_rann_utsav_2026_white_rann_kutch_guide from "@/content/guides/rann-utsav-2026-white-rann-kutch-guide";
import g_ranthambore_tiger_safari_guide from "@/content/guides/ranthambore-tiger-safari-guide";
import g_rishikesh_haridwar_ganga_aarti_guide from "@/content/guides/rishikesh-haridwar-ganga-aarti-guide";
import g_rishikesh_yoga_festival_ashram_guide from "@/content/guides/rishikesh-yoga-festival-ashram-guide";
import g_samarkand_travel_guide from "@/content/guides/samarkand-travel-guide";
import g_sarnath_from_varanasi from "@/content/guides/sarnath-from-varanasi";
import g_sigiriya_guide from "@/content/guides/sigiriya-guide";
import g_suleymaniye_mosque_sinan_istanbul_guide from "@/content/guides/suleymaniye-mosque-sinan-istanbul-guide";
import g_taj_mahal_tickets_timings_guide from "@/content/guides/taj-mahal-tickets-timings-guide";
import g_thanjavur_brihadeeswarar_temple_guide from "@/content/guides/thanjavur-brihadeeswarar-temple-guide";
import g_theyyam_season_north_kerala_guide from "@/content/guides/theyyam-season-north-kerala-guide";
import g_tigers_nest_hike_paro_taktsang_guide from "@/content/guides/tigers-nest-hike-paro-taktsang-guide";
import g_tihar_nepal_2026_guide from "@/content/guides/tihar-nepal-2026-guide";
import g_tirta_empul_bali_water_temples_guide from "@/content/guides/tirta-empul-bali-water-temples-guide";
import g_varanasi_dos_and_donts_first_time from "@/content/guides/varanasi-dos-and-donts-first-time";
import g_varanasi_ghats_guide from "@/content/guides/varanasi-ghats-guide";
import g_varanasi_in_winter from "@/content/guides/varanasi-in-winter";
import g_varanasi_street_food_guide from "@/content/guides/varanasi-street-food-guide";
import g_varanasi_sunrise_boat_ride_guide from "@/content/guides/varanasi-sunrise-boat-ride-guide";
import g_vatican_museums_sistine_chapel_guide from "@/content/guides/vatican-museums-sistine-chapel-guide";
import g_victoria_memorial_old_calcutta_guide from "@/content/guides/victoria-memorial-old-calcutta-guide";
import g_wadi_rum_desert_camp_guide from "@/content/guides/wadi-rum-desert-camp-guide";
import g_where_to_stay_in_varanasi from "@/content/guides/where-to-stay-in-varanasi";

export const dailyPosts: Post[] = [
  g_abu_simbel_sun_festival_temples_guide,
  g_acropolis_tickets_athens_guide,
  g_adalaj_stepwell_modhera_sun_temple_guide,
  g_ajanta_ellora_caves_guide,
  g_amber_fort_jaipur_guide,
  g_angkor_wat_sunrise_tickets_guide,
  g_bayon_ta_prohm_angkor_thom_guide,
  g_best_time_to_visit_varanasi,
  g_bhaktapur_durbar_square_nyatapola_guide,
  g_bhutan_black_necked_crane_festival_2026,
  g_bibi_ka_maqbara_daulatabad_fort_guide,
  g_bodh_gaya_mahabodhi_temple_guide,
  g_borobudur_temple_climb_tickets_guide,
  g_braj_holi_2027_barsana_vrindavan_guide,
  g_buddha_last_journey_vaishali_kushinagar_lumbini_guide,
  g_bukhara_travel_guide,
  g_buying_banarasi_silk_saree_varanasi,
  g_cappadocia_balloons_goreme_rock_churches_guide,
  g_chefchaouen_blue_city_morocco_guide,
  g_chhath_puja_varanasi_2026,
  g_chiang_mai_temples_doi_suthep_guide,
  g_chittorgarh_fort_vijay_stambh_guide,
  g_colosseum_tickets_rome_guide,
  g_cusco_travel_guide,
  g_delphi_oracle_sanctuary_apollo_guide,
  g_dev_deepawali_2026_varanasi_guide,
  g_diwali_in_varanasi_2026,
  g_durga_puja_kolkata_2026_guide,
  g_fatehpur_sikri_guide,
  g_fes_medina_guide,
  g_florence_duomo_brunelleschi_dome_climb_guide,
  g_fontainhas_panaji_latin_quarter_guide,
  g_galle_fort_ramparts_walk_sri_lanka_guide,
  g_ganga_aarti_timings_varanasi,
  g_golden_temple_amritsar_guide,
  g_grand_egyptian_museum_guide,
  g_grand_palace_bangkok_guide,
  g_gwalior_fort_man_mandir_guide,
  g_hampi_travel_guide,
  g_hooghly_ferry_dakshineswar_belur_math_guide,
  g_how_many_days_in_varanasi,
  g_how_to_reach_varanasi,
  g_humayuns_tomb_delhi_guide,
  g_istanbul_hagia_sophia_blue_mosque_guide,
  g_jerash_roman_city_jordan_guide,
  g_kandy_temple_of_the_tooth_guide,
  g_kashi_banaras_varanasi_names_explained,
  g_kashi_vishwanath_darshan_guide,
  g_kerala_backwaters_houseboat_guide,
  g_khajuraho_temples_guide,
  g_khiva_itchan_kala_walled_city_guide,
  g_kinkakuji_golden_pavilion_ryoanji_kyoto_guide,
  g_konark_sun_temple_guide,
  g_kyoto_autumn_leaves_guide,
  g_kyoto_new_year_temple_bells_hatsumode_guide,
  g_ladakh_monasteries_thiksey_hemis_alchi_guide,
  g_lake_titicaca_uros_taquile_islands_guide,
  g_loy_krathong_yi_peng_2026_guide,
  g_luxor_valley_of_the_kings_karnak_guide,
  g_machu_picchu_tickets_circuits_guide,
  g_mahabalipuram_shore_temple_arjunas_penance_guide,
  g_manikarnika_ghat_what_to_know,
  g_marrakech_to_merzouga_sahara_guide,
  g_mathura_vishram_ghat_yamuna_aarti_guide,
  g_meteora_monasteries_visiting_guide,
  g_mukteswar_temple_old_bhubaneswar_guide,
  g_nubra_valley_khardung_la_diskit_hunder_guide,
  g_old_delhi_red_fort_jama_masjid_guide,
  g_pashupatinath_boudhanath_kathmandu_guide,
  g_pattadakal_temples_chalukya_guide,
  g_petra_tickets_jordan_pass_guide,
  g_prayagraj_sangam_from_varanasi,
  g_pushkar_fair_2026_guide,
  g_rann_utsav_2026_white_rann_kutch_guide,
  g_ranthambore_tiger_safari_guide,
  g_rishikesh_haridwar_ganga_aarti_guide,
  g_rishikesh_yoga_festival_ashram_guide,
  g_samarkand_travel_guide,
  g_sarnath_from_varanasi,
  g_sigiriya_guide,
  g_suleymaniye_mosque_sinan_istanbul_guide,
  g_taj_mahal_tickets_timings_guide,
  g_thanjavur_brihadeeswarar_temple_guide,
  g_theyyam_season_north_kerala_guide,
  g_tigers_nest_hike_paro_taktsang_guide,
  g_tihar_nepal_2026_guide,
  g_tirta_empul_bali_water_temples_guide,
  g_varanasi_dos_and_donts_first_time,
  g_varanasi_ghats_guide,
  g_varanasi_in_winter,
  g_varanasi_street_food_guide,
  g_varanasi_sunrise_boat_ride_guide,
  g_vatican_museums_sistine_chapel_guide,
  g_victoria_memorial_old_calcutta_guide,
  g_wadi_rum_desert_camp_guide,
  g_where_to_stay_in_varanasi,
];
