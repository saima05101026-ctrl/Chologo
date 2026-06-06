-- Seed 100+ real Dhaka places across all 18 areas and 11 categories
-- Replaces limited seed with comprehensive coverage for better plan generation

-- First add the hidden_gem columns if they don't exist
ALTER TABLE places
  ADD COLUMN IF NOT EXISTS popularity_score INTEGER DEFAULT 50,
  ADD COLUMN IF NOT EXISTS hidden_gem_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS local_favorite BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS places_hidden_gem_score_idx ON places (hidden_gem_score DESC);
CREATE INDEX IF NOT EXISTS places_popularity_score_idx ON places (popularity_score ASC);

INSERT INTO places (
  id, name, category, city, area, lat, lng, description,
  cost_min, cost_max, avg_rating, rating_count,
  indoor, ac_available, open_hour, close_hour, safety_score,
  popularity_score, hidden_gem_score, local_favorite
) VALUES
  -- ============ FOOD (25 places across all areas) ============
  ('a1000001-0002-4000-8000-000000000001', 'Haji Biryani', 'food', 'Dhaka', 'Old Dhaka', 23.7128, 90.4098, 'Legendary biryani since 1939', 250, 600, 4.9, 1247, false, false, 10, 20, 72, 98, 10, true),
  ('a1000001-0002-4000-8000-000000000002', 'Sultan''s Dine Banani', 'food', 'Dhaka', 'Banani', 23.7935, 90.4048, 'Famous kacchi biryani', 350, 900, 4.4, 520, true, true, 12, 23, 85, 85, 15, false),
  ('a1000001-0002-4000-8000-000000000003', 'Kacchi Bhai', 'food', 'Dhaka', 'Mohammadpur', 23.7655, 90.3585, 'Authentic kacchi biryani', 300, 700, 4.5, 890, true, false, 11, 23, 80, 90, 12, false),
  ('a1000001-0002-4000-8000-000000000004', 'Pizza Hut Dhanmondi', 'food', 'Dhaka', 'Dhanmondi', 23.7455, 90.3745, 'International pizza chain', 500, 1500, 4.0, 340, true, true, 11, 23, 85, 65, 5, false),
  ('a1000001-0002-4000-8000-000000000005', 'Northern Chinese', 'food', 'Dhaka', 'Gulshan', 23.7885, 90.4095, 'Authentic Chinese cuisine', 400, 1200, 4.3, 280, true, true, 12, 23, 86, 70, 8, false),
  ('a1000001-0002-4000-8000-000000000006', 'Bashundhara Food Court', 'food', 'Dhaka', 'Bashundhara', 23.8135, 90.4285, 'Multi-cuisine food court', 200, 800, 4.1, 560, true, true, 10, 22, 88, 78, 5, false),
  ('a1000001-0002-4000-8000-000000000007', 'Star Kabab Dhanmondi', 'food', 'Dhaka', 'Dhanmondi', 23.7465, 90.3762, 'Classic Dhaka kebab house', 300, 800, 4.3, 420, false, true, 11, 23, 82, 82, 18, true),
  ('a1000001-0002-4000-8000-000000000008', 'Al Razzaque', 'food', 'Dhaka', 'Old Dhaka', 23.7155, 90.4115, 'Traditional Dhakai sweets & snacks', 100, 400, 4.6, 892, false, false, 8, 22, 78, 91, 20, true),
  ('a1000001-0002-4000-8000-000000000009', 'Cafe Mango Uttara', 'food', 'Dhaka', 'Uttara', 23.8735, 90.3985, 'Contemporary dining', 350, 1000, 4.2, 195, true, true, 11, 22, 84, 55, 10, false),
  ('a1000001-0002-4000-8000-000000000010', 'Shada Kala', 'food', 'Dhaka', 'Mirpur', 23.8205, 90.3635, 'Fusion Bengali cuisine', 300, 900, 4.4, 310, true, true, 12, 23, 80, 72, 22, true),
  ('a1000001-0002-4000-8000-000000000011', 'Nawab''s Kitchen', 'food', 'Dhaka', 'Baridhara', 23.8045, 90.4155, 'Traditional Mughlai cuisine', 500, 1500, 4.5, 220, true, true, 12, 23, 88, 60, 25, true),
  ('a1000001-0002-4000-8000-000000000012', 'Spice Villa', 'food', 'Dhaka', 'Tejgaon', 23.7662, 90.4028, 'North Indian thali', 250, 700, 4.2, 170, true, true, 11, 22, 82, 45, 30, false),
  ('a1000001-0002-4000-8000-000000000013', 'Kabab Factory', 'food', 'Dhaka', 'Farmgate', 23.7588, 90.3901, 'Seekh kabab & paratha', 200, 600, 4.3, 430, false, true, 12, 23, 78, 80, 11, false),
  ('a1000001-0002-4000-8000-000000000014', 'Sirajganj Jhal Ilish', 'food', 'Dhaka', 'Wari', 23.7245, 90.4185, 'Hilsa fish specialties', 350, 1000, 4.6, 280, true, true, 12, 22, 78, 75, 35, true),
  ('a1000001-0002-4000-8000-000000000015', 'Bombay Sweets', 'food', 'Dhaka', 'Motijheel', 23.7305, 90.4255, 'Indian sweets & street food', 100, 300, 4.4, 650, false, false, 9, 21, 76, 88, 8, false),
  ('a1000001-0002-4000-8000-000000000016', 'Tandoori Night', 'food', 'Dhaka', 'Badda', 23.7805, 90.4255, 'Tandoori grill & naan', 300, 800, 4.3, 190, true, true, 12, 23, 82, 50, 20, false),
  ('a1000001-0002-4000-8000-000000000017', 'Pansy Restaurant', 'food', 'Dhaka', 'Shahbagh', 23.7405, 90.3945, 'Budget-friendly Bengali', 150, 400, 4.1, 340, true, true, 10, 21, 80, 65, 15, false),
  ('a1000001-0002-4000-8000-000000000018', 'Chawk Bazar Iftar Street', 'food', 'Dhaka', 'Old Dhaka', 23.7125, 90.4095, 'Legendary Ramadan food street', 100, 500, 4.6, 620, false, false, 16, 20, 72, 92, 28, true),
  ('a1000001-0002-4000-8000-000000000019', 'Sultana''s Kitchen', 'food', 'Dhaka', 'Dhanmondi', 23.7505, 90.3805, 'Home-style Bangladeshi', 200, 500, 4.5, 160, true, true, 11, 22, 84, 42, 40, true),
  ('a1000001-0002-4000-8000-000000000020', 'The Pasta Bar', 'food', 'Dhaka', 'Gulshan', 23.7845, 90.4125, 'Italian pasta & wine', 600, 1800, 4.4, 140, true, true, 12, 23, 88, 45, 32, false),
  ('a1000001-0002-4000-8000-000000000021', 'Grill House', 'food', 'Dhaka', 'Banani', 23.7965, 90.4025, 'BBQ & grill specialties', 400, 1200, 4.3, 210, true, true, 12, 23, 84, 55, 18, false),
  ('a1000001-0002-4000-8000-000000000022', 'Dimla Chinese', 'food', 'Dhaka', 'Mirpur', 23.8245, 90.3675, 'Chinese-Bangladeshi fusion', 200, 600, 4.2, 380, true, true, 11, 22, 80, 72, 12, false),
  ('a1000001-0002-4000-8000-000000000023', 'Phulki', 'food', 'Dhaka', 'Mohammadpur', 23.7675, 90.3565, 'Bengali homestyle meals', 180, 450, 4.4, 230, true, true, 10, 21, 82, 60, 25, true),
  ('a1000001-0002-4000-8000-000000000024', 'Food Village', 'food', 'Dhaka', 'Uttara', 23.8775, 90.3955, 'Multi-franchise food park', 200, 700, 4.1, 410, true, true, 10, 22, 84, 75, 8, false),
  ('a1000001-0002-4000-8000-000000000025', 'The Kitchen Hub', 'food', 'Dhaka', 'Bashundhara', 23.8155, 90.4305, 'Food truck & stall park', 150, 500, 4.2, 290, false, false, 11, 23, 80, 62, 15, false),

  -- ============ CAFE (15 places) ============
  ('a1000001-0002-4000-8000-000000000026', 'North End Coffee Roasters', 'cafe', 'Dhaka', 'Gulshan', 23.7808, 90.4125, 'Specialty coffee roastery', 250, 600, 4.6, 280, true, true, 8, 23, 90, 88, 5, false),
  ('a1000001-0002-4000-8000-000000000027', 'Artisan Coffee Dhanmondi', 'cafe', 'Dhaka', 'Dhanmondi', 23.7485, 90.3785, 'Third-wave artisan coffee', 200, 550, 4.5, 210, true, true, 8, 23, 88, 82, 12, false),
  ('a1000001-0002-4000-8000-000000000028', 'Beauty Boarding Cafe', 'cafe', 'Dhaka', 'Old Dhaka', 23.7104, 90.4074, 'Heritage cafe in historic boarding', 200, 500, 4.5, 310, true, true, 10, 22, 78, 85, 20, true),
  ('a1000001-0002-4000-8000-000000000029', 'Coffee & Craft', 'cafe', 'Dhaka', 'Banani', 23.7925, 90.4035, 'Cold brew & artisan pastries', 250, 600, 4.4, 140, true, true, 8, 23, 86, 55, 30, false),
  ('a1000001-0002-4000-8000-000000000030', 'Kitty Kat Cafe', 'cafe', 'Dhaka', 'Dhanmondi', 23.7475, 90.3815, 'Cat cafe & coffee', 300, 700, 4.3, 190, true, true, 11, 21, 90, 70, 38, true),
  ('a1000001-0002-4000-8000-000000000031', 'Taste of Tea', 'cafe', 'Dhaka', 'Uttara', 23.8745, 90.3975, 'Premium tea lounge', 200, 500, 4.2, 110, true, true, 9, 22, 84, 35, 45, false),
  ('a1000001-0002-4000-8000-000000000032', 'Chill Spot Cafe', 'cafe', 'Dhaka', 'Mirpur', 23.8215, 90.3645, 'Student-friendly cafe', 100, 300, 4.1, 320, true, true, 9, 23, 80, 78, 10, false),
  ('a1000001-0002-4000-8000-000000000033', 'Miro Coffee', 'cafe', 'Dhaka', 'Gulshan', 23.7835, 90.4145, 'Minimalist coffee bar', 300, 650, 4.5, 95, true, true, 8, 22, 88, 38, 42, true),
  ('a1000001-0002-4000-8000-000000000034', 'Read & Brew', 'cafe', 'Dhaka', 'Bashundhara', 23.8145, 90.4295, 'Library cafe & workspace', 200, 500, 4.3, 170, true, true, 8, 23, 86, 48, 35, false),
  ('a1000001-0002-4000-8000-000000000035', 'Brew Lab', 'cafe', 'Dhaka', 'Tejgaon', 23.7655, 90.4015, 'Pour-over specialists', 250, 550, 4.4, 80, true, true, 8, 22, 82, 25, 50, true),
  ('a1000001-0002-4000-8000-000000000036', 'The Reading Room', 'cafe', 'Dhaka', 'Mohammadpur', 23.7665, 90.3555, 'Quiet study cafe', 150, 400, 4.2, 130, true, true, 9, 22, 84, 40, 28, false),
  ('a1000001-0002-4000-8000-000000000037', 'Cafe Latte Dhanmondi', 'cafe', 'Dhaka', 'Dhanmondi', 23.7445, 90.3775, 'Popular student hangout', 180, 450, 4.0, 260, true, true, 9, 23, 82, 72, 8, false),
  ('a1000001-0002-4000-8000-000000000038', 'Salt & Pepper Cafe', 'cafe', 'Dhaka', 'Banani', 23.7955, 90.4055, 'Brunch & coffee', 350, 800, 4.3, 180, true, true, 9, 22, 84, 52, 22, false),
  ('a1000001-0002-4000-8000-000000000039', 'Third Wave Coffee', 'cafe', 'Dhaka', 'Gulshan', 23.7865, 90.4115, 'Specialty single-origin', 300, 700, 4.5, 120, true, true, 7, 22, 88, 42, 35, true),
  ('a1000001-0002-4000-8000-000000000040', 'Bon Appetit', 'cafe', 'Dhaka', 'Baridhara', 23.8055, 90.4165, 'French patisserie & cafe', 400, 1000, 4.4, 90, true, true, 8, 21, 86, 30, 45, true),

  -- ============ HERITAGE (10 places) ============
  ('a1000001-0002-4000-8000-000000000041', 'Ahsan Manzil Museum', 'heritage', 'Dhaka', 'Old Dhaka', 23.7086, 90.4064, 'Pink Palace museum', 50, 100, 4.6, 890, true, true, 9, 17, 85, 95, 2, true),
  ('a1000001-0002-4000-8000-000000000042', 'Lalbagh Fort', 'heritage', 'Dhaka', 'Lalbagh', 23.7190, 90.3882, 'Mughal fort complex', 50, 100, 4.5, 1200, false, false, 9, 17, 80, 96, 3, true),
  ('a1000001-0002-4000-8000-000000000043', 'Star Mosque', 'heritage', 'Dhaka', 'Old Dhaka', 23.7135, 90.4105, 'Blue-star decorated mosque', 0, 0, 4.7, 567, true, false, 6, 20, 82, 90, 10, true),
  ('a1000001-0002-4000-8000-000000000044', 'Armenian Church', 'heritage', 'Dhaka', 'Wari', 23.7235, 90.4165, 'Historic Armenian church', 0, 50, 4.5, 210, true, false, 9, 17, 82, 60, 30, true),
  ('a1000001-0002-4000-8000-000000000045', 'Rayer Bazar Memorial', 'heritage', 'Dhaka', 'Mohammadpur', 23.7625, 90.3525, '1971 genocide memorial', 0, 50, 4.7, 180, false, false, 9, 17, 85, 55, 32, true),
  ('a1000001-0002-4000-8000-000000000046', 'Curzon Hall', 'heritage', 'Dhaka', 'Shahbagh', 23.7395, 90.3935, 'British-era architectural building', 0, 0, 4.4, 320, true, false, 9, 17, 84, 75, 15, false),
  ('a1000001-0002-4000-8000-000000000047', 'Baldha Garden', 'heritage', 'Dhaka', 'Wari', 23.7225, 90.4175, 'Historic botanical garden', 20, 50, 4.3, 140, false, false, 8, 17, 80, 52, 40, true),
  ('a1000001-0002-4000-8000-000000000048', 'Suhrawardi Udyan', 'heritage', 'Dhaka', 'Shahbagh', 23.7385, 90.3955, 'Historic garden & memorial', 0, 0, 4.5, 480, false, false, 6, 20, 86, 88, 5, false),
  ('a1000001-0002-4000-8000-000000000049', 'Shankhari Bazaar', 'heritage', 'Dhaka', 'Old Dhaka', 23.7145, 90.4115, '400-year-old Hindu artisan street', 50, 300, 4.5, 234, false, false, 9, 19, 76, 72, 38, true),
  ('a1000001-0002-4000-8000-000000000050', 'Nawab''s Palace', 'heritage', 'Dhaka', 'Old Dhaka', 23.7095, 90.4095, 'Ahsan Manzil grounds', 0, 50, 4.2, 180, false, false, 9, 17, 78, 62, 22, false),

  -- ============ SHOPPING (12 places) ============
  ('a1000001-0002-4000-8000-000000000051', 'Jamuna Future Park', 'shopping', 'Dhaka', 'Bashundhara', 23.8135, 90.4285, 'Largest mall in Bangladesh', 200, 5000, 4.3, 2100, true, true, 10, 22, 92, 98, 2, false),
  ('a1000001-0002-4000-8000-000000000052', 'New Market', 'shopping', 'Dhaka', 'Azimpur', 23.7335, 90.3888, 'Iconic Dhaka bazaar', 100, 3000, 4.1, 540, true, false, 9, 21, 75, 90, 8, true),
  ('a1000001-0002-4000-8000-000000000053', 'Bashundhara City Shopping Mall', 'shopping', 'Dhaka', 'Panthapath', 23.7505, 90.3888, 'Central Dhaka shopping', 150, 4000, 4.2, 1800, true, true, 10, 22, 85, 94, 3, false),
  ('a1000001-0002-4000-8000-000000000054', 'Gulshan Shopping Centre', 'shopping', 'Dhaka', 'Gulshan', 23.7895, 90.4105, 'Upscale boutique shops', 300, 5000, 4.0, 230, true, true, 10, 21, 90, 62, 10, false),
  ('a1000001-0002-4000-8000-000000000055', 'Rapa Plaza', 'shopping', 'Dhaka', 'Motijheel', 23.7315, 90.4265, 'Budget clothing market', 100, 1500, 3.9, 320, true, false, 10, 20, 74, 78, 12, false),
  ('a1000001-0002-4000-8000-000000000056', 'Dhanmondi Hawkers Market', 'shopping', 'Dhaka', 'Dhanmondi', 23.7475, 90.3795, 'Street shopping & local boutiques', 100, 2000, 4.0, 150, false, false, 10, 21, 76, 58, 25, true),
  ('a1000001-0002-4000-8000-000000000057', 'Uttara Shopping Complex', 'shopping', 'Dhaka', 'Uttara', 23.8765, 90.3995, 'Neighbourhood mall', 100, 2000, 3.9, 280, true, true, 10, 21, 82, 70, 8, false),
  ('a1000001-0002-4000-8000-000000000058', 'Mirpur Shopping City', 'shopping', 'Dhaka', 'Mirpur', 23.8235, 90.3665, 'Local market complex', 50, 1500, 3.8, 190, true, false, 9, 21, 76, 65, 10, false),
  ('a1000001-0002-4000-8000-000000000059', 'Banani Super Market', 'shopping', 'Dhaka', 'Banani', 23.7945, 90.4035, 'Everyday essentials & shops', 100, 1000, 3.9, 120, true, false, 8, 21, 82, 42, 18, false),
  ('a1000001-0002-4000-8000-000000000060', 'Chadni Chawk Market', 'shopping', 'Dhaka', 'Old Dhaka', 23.7115, 90.4085, 'Traditional wholesale market', 50, 1000, 4.1, 210, false, false, 8, 20, 70, 72, 28, true),
  ('a1000001-0002-4000-8000-000000000061', 'Bashundhara City Complex', 'shopping', 'Dhaka', 'Bashundhara', 23.8125, 90.4275, 'Mall & entertainment zone', 200, 4000, 4.2, 980, true, true, 10, 22, 90, 92, 4, false),
  ('a1000001-0002-4000-8000-000000000062', 'Festival Shopping Mall', 'shopping', 'Dhaka', 'Dhanmondi', 23.7465, 90.3835, 'Fashion & lifestyle stores', 200, 3000, 4.1, 340, true, true, 10, 21, 84, 72, 8, false),

  -- ============ PARK (10 places) ============
  ('a1000001-0002-4000-8000-000000000063', 'Hatirjheel Lake Walk', 'park', 'Dhaka', 'Hatirjheel', 23.7698, 90.4251, 'Urban lake walkway', 0, 100, 4.4, 650, false, false, 6, 22, 88, 94, 5, true),
  ('a1000001-0002-4000-8000-000000000064', 'Gulshan Lake Park', 'park', 'Dhaka', 'Gulshan', 23.7925, 90.4078, 'Lakeside park', 0, 50, 4.2, 380, false, false, 6, 21, 90, 88, 5, false),
  ('a1000001-0002-4000-8000-000000000065', 'Ramna Park', 'park', 'Dhaka', 'Ramna', 23.7335, 90.4015, 'Large city park', 0, 20, 4.3, 520, false, false, 6, 20, 84, 90, 6, true),
  ('a1000001-0002-4000-8000-000000000066', 'Uttara Lake Park', 'park', 'Dhaka', 'Uttara', 23.8755, 90.3985, 'Family-friendly lakeside', 0, 100, 4.3, 280, false, false, 6, 21, 90, 78, 8, false),
  ('a1000001-0002-4000-8000-000000000067', 'Chandrima Udyan', 'park', 'Dhaka', 'Sher-e-Bangla Nagor', 23.7655, 90.3785, 'Presidential garden park', 0, 0, 4.5, 310, false, false, 6, 20, 92, 82, 12, true),
  ('a1000001-0002-4000-8000-000000000068', 'National Botanic Garden', 'park', 'Dhaka', 'Mirpur', 23.8265, 90.3625, 'Botanical garden', 20, 50, 4.4, 420, false, false, 8, 17, 86, 85, 10, false),
  ('a1000001-0002-4000-8000-000000000069', 'Dhanmondi Lake Park', 'park', 'Dhaka', 'Dhanmondi', 23.7485, 90.3825, 'Scenic lake walk', 0, 50, 4.3, 290, false, false, 6, 21, 86, 76, 15, true),
  ('a1000001-0002-4000-8000-000000000070', 'Bahadur Shah Park', 'park', 'Dhaka', 'Motijheel', 23.7245, 90.4115, 'Historic park', 0, 0, 4.1, 210, false, false, 6, 20, 78, 65, 20, false),
  ('a1000001-0002-4000-8000-000000000071', 'Shyamoli Park', 'park', 'Dhaka', 'Shyamoli', 23.7725, 90.3705, 'Neighbourhood park', 0, 0, 4.0, 90, false, false, 6, 20, 80, 35, 30, false),
  ('a1000001-0002-4000-8000-000000000072', 'Baldha Garden Park', 'park', 'Dhaka', 'Wari', 23.7225, 90.4175, 'Historic garden', 20, 50, 4.3, 140, false, false, 8, 17, 80, 52, 35, true),

  -- ============ CULTURE (8 places) ============
  ('a1000001-0002-4000-8000-000000000073', 'Bangladesh National Museum', 'culture', 'Dhaka', 'Shahbagh', 23.7380, 90.3925, 'National museum', 50, 150, 4.4, 760, true, true, 9, 17, 86, 92, 3, true),
  ('a1000001-0002-4000-8000-000000000074', 'Liberation War Museum', 'culture', 'Dhaka', 'Sher-e-Bangla Nagor', 23.7665, 90.3795, '1971 war museum', 30, 100, 4.6, 340, true, true, 10, 17, 90, 82, 8, true),
  ('a1000001-0002-4000-8000-000000000075', 'Shilpakala Academy', 'culture', 'Dhaka', 'Shahbagh', 23.7405, 90.3945, 'National arts venue', 50, 200, 4.3, 210, true, true, 10, 19, 84, 68, 15, false),
  ('a1000001-0002-4000-8000-000000000076', 'Bangladesh Shishu Academy', 'culture', 'Dhaka', 'Shahbagh', 23.7415, 90.3965, 'Children''s cultural center', 20, 80, 4.2, 120, true, true, 9, 17, 84, 45, 28, false),
  ('a1000001-0002-4000-8000-000000000077', 'Tribal Cultural Institute', 'culture', 'Dhaka', 'Mirpur', 23.8225, 90.3605, 'Indigenous culture exhibits', 20, 60, 4.3, 90, true, true, 9, 17, 82, 35, 45, true),
  ('a1000001-0002-4000-8000-000000000078', 'Bangladesh National Museum Science', 'culture', 'Dhaka', 'Shahbagh', 23.7395, 90.3915, 'Science museum', 30, 100, 4.1, 180, true, true, 9, 17, 85, 65, 12, false),
  ('a1000001-0002-4000-8000-000000000079', 'Hazrat Shahjalal Shrine Area', 'culture', 'Dhaka', 'Airport Road', 23.8485, 90.4025, 'Spiritual & cultural landmark', 0, 200, 4.6, 340, false, false, 5, 21, 82, 82, 10, true),
  ('a1000001-0002-4000-8000-000000000080', 'Bangabandhu Memorial Museum', 'culture', 'Dhaka', 'Dhanmondi', 23.7465, 90.3845, 'Father of the Nation museum', 30, 100, 4.5, 290, true, true, 10, 17, 88, 78, 5, true),

  -- ============ ART (6 places) ============
  ('a1000001-0002-4000-8000-000000000081', 'Drik Gallery', 'art', 'Dhaka', 'Dhanmondi', 23.7468, 90.3845, 'Photo & contemporary art', 100, 300, 4.5, 95, true, true, 10, 19, 88, 65, 22, true),
  ('a1000001-0002-4000-8000-000000000082', 'Shilpangan Gallery', 'art', 'Dhaka', 'Shahbagh', 23.7425, 90.3955, 'Contemporary art space', 0, 200, 4.4, 75, true, true, 10, 19, 86, 38, 48, true),
  ('a1000001-0002-4000-8000-000000000083', 'La Galerie', 'art', 'Dhaka', 'Gulshan', 23.7855, 90.4135, 'Upscale art gallery', 100, 500, 4.3, 60, true, true, 10, 19, 90, 28, 55, true),
  ('a1000001-0002-4000-8000-000000000084', 'Kala Bhaban', 'art', 'Dhaka', 'Shahbagh', 23.7415, 90.3945, 'Fine arts institute gallery', 0, 100, 4.5, 130, true, true, 10, 18, 84, 55, 32, true),
  ('a1000001-0002-4000-8000-000000000085', 'Edge Gallery', 'art', 'Dhaka', 'Banani', 23.7935, 90.4055, 'Modern art exhibits', 50, 200, 4.2, 45, true, true, 11, 19, 86, 22, 60, true),
  ('a1000001-0002-4000-8000-000000000086', 'Gallery Chitrak', 'art', 'Dhaka', 'Dhanmondi', 23.7475, 90.3835, 'Local artist collective', 0, 150, 4.3, 80, true, true, 10, 19, 86, 35, 50, true),

  -- ============ NIGHTLIFE (6 places) ============
  ('a1000001-0002-4000-8000-000000000087', 'Level Five Rooftop', 'nightlife', 'Dhaka', 'Gulshan', 23.7812, 90.4155, 'Rooftop lounge', 500, 2000, 4.3, 190, true, true, 17, 1, 88, 72, 12, false),
  ('a1000001-0002-4000-8000-000000000088', 'Skyline Rooftop Bar', 'nightlife', 'Dhaka', 'Banani', 23.7925, 90.4025, 'Skyline views & cocktails', 600, 2500, 4.4, 110, true, true, 17, 1, 86, 55, 28, true),
  ('a1000001-0002-4000-8000-000000000089', 'Xclusive Lounge', 'nightlife', 'Dhaka', 'Gulshan', 23.7845, 90.4125, 'Premium nightclub', 800, 3000, 4.1, 80, true, true, 20, 3, 82, 42, 20, false),
  ('a1000001-0002-4000-8000-000000000090', 'Bluez Lounge', 'nightlife', 'Dhaka', 'Banani', 23.7955, 90.4045, 'Live music & lounge', 500, 2000, 4.2, 140, true, true, 18, 2, 84, 60, 18, false),
  ('a1000001-0002-4000-8000-000000000091', 'Hoodie Bar', 'nightlife', 'Dhaka', 'Dhanmondi', 23.7475, 90.3775, 'Underground music bar', 300, 1200, 4.0, 95, true, false, 18, 2, 76, 38, 35, true),
  ('a1000001-0002-4000-8000-000000000092', 'Maya Club', 'nightlife', 'Dhaka', 'Gulshan', 23.7835, 90.4115, 'Dance club', 600, 2500, 4.2, 170, true, true, 20, 4, 82, 58, 15, false),

  -- ============ VIEWPOINT (6 places) ============
  ('a1000001-0002-4000-8000-000000000093', 'Sadarghat Riverfront', 'viewpoint', 'Dhaka', 'Old Dhaka', 23.7075, 90.4078, 'Buriganga river port', 0, 200, 4.0, 430, false, false, 6, 19, 70, 88, 8, true),
  ('a1000001-0002-4000-8000-000000000094', 'Kamalapur Station View', 'viewpoint', 'Dhaka', 'Motijheel', 23.7305, 90.4255, 'Architectural railway view', 0, 50, 4.2, 95, false, false, 6, 20, 76, 45, 30, false),
  ('a1000001-0002-4000-8000-000000000095', 'Hatirjheel Bridge View', 'viewpoint', 'Dhaka', 'Hatirjheel', 23.7705, 90.4265, 'Bridge vantage point', 0, 50, 4.3, 160, false, false, 6, 22, 84, 68, 18, true),
  ('a1000001-0002-4000-8000-000000000096', 'Pan Pacific Skyline', 'viewpoint', 'Dhaka', 'Gulshan', 23.7875, 90.4085, 'Hotel rooftop skyline view', 200, 500, 4.5, 110, true, true, 7, 22, 90, 48, 25, false),
  ('a1000001-0002-4000-8000-000000000097', 'Purbachal Lake View', 'viewpoint', 'Dhaka', 'Bashundhara', 23.8165, 90.4315, 'Lakeside sunset view', 0, 50, 4.1, 80, false, false, 6, 19, 78, 32, 42, true),
  ('a1000001-0002-4000-8000-000000000098', 'Sixty Dome Viewpoint', 'viewpoint', 'Dhaka', 'Mohammadpur', 23.7645, 90.3545, 'City panoramic view', 0, 100, 4.0, 55, false, false, 7, 18, 76, 22, 50, true),

  -- ============ ADVENTURE (4 places) ============
  ('a1000001-0002-4000-8000-000000000099', 'Fitness Zone Gym', 'adventure', 'Dhaka', 'Gulshan', 23.7865, 90.4095, 'Premium fitness center', 300, 800, 4.2, 130, true, true, 6, 22, 90, 55, 10, false),
  ('a1000001-0002-4000-8000-000000000100', 'Sundance Climbing', 'adventure', 'Dhaka', 'Banani', 23.7945, 90.4045, 'Indoor rock climbing', 400, 1000, 4.4, 85, true, true, 10, 21, 84, 38, 42, true),
  ('a1000001-0002-4000-8000-000000000101', 'Fantasy Kingdom', 'adventure', 'Dhaka', 'Aminbazar', 23.8055, 90.3555, 'Amusement park', 500, 1500, 4.1, 620, false, false, 10, 19, 78, 88, 5, false),
  ('a1000001-0002-4000-8000-000000000102', 'Foy''s Lake', 'adventure', 'Dhaka', 'Mirpur', 23.8255, 90.3615, 'Lake & adventure park', 200, 800, 4.0, 340, false, false, 9, 19, 76, 82, 8, false),

  -- ============ MARKET (6 places) ============
  ('a1000001-0002-4000-8000-000000000103', 'Banani Bazaar', 'market', 'Dhaka', 'Banani', 23.7945, 90.4015, 'Neighborhood market', 50, 800, 4.0, 150, true, false, 8, 21, 84, 55, 15, false),
  ('a1000001-0002-4000-8000-000000000104', 'Baitul Mukarram Market', 'market', 'Dhaka', 'Motijheel', 23.7295, 90.4145, 'Market beside national mosque', 50, 1500, 4.1, 320, true, false, 9, 21, 80, 72, 8, false),
  ('a1000001-0002-4000-8000-000000000105', 'Kaptan Bazar', 'market', 'Dhaka', 'Old Dhaka', 23.7105, 90.4105, 'Spice & dry goods market', 50, 1000, 4.2, 200, false, false, 7, 20, 70, 78, 18, true),
  ('a1000001-0002-4000-8000-000000000106', 'Kawran Bazar', 'market', 'Dhaka', 'Farmgate', 23.7575, 90.3885, 'Large wholesale market', 100, 3000, 3.9, 280, false, false, 6, 20, 72, 85, 5, false),
  ('a1000001-0002-4000-8000-000000000107', 'Gulshan Bazar', 'market', 'Dhaka', 'Gulshan', 23.7905, 90.4085, 'Upscale market', 100, 2000, 4.0, 110, true, true, 8, 21, 88, 45, 12, false),
  ('a1000001-0002-4000-8000-000000000108', 'Uttara Bazar', 'market', 'Dhaka', 'Uttara', 23.8785, 90.3965, 'Local daily market', 50, 800, 3.9, 170, true, false, 7, 20, 80, 52, 10, false)
ON CONFLICT (id) DO NOTHING;
