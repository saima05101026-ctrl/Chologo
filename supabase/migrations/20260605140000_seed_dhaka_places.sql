-- Seed Dhaka places for trip generation (avoids AI discovery fallback)
INSERT INTO places (
  id, name, category, city, area, lat, lng, description,
  cost_min, cost_max, avg_rating, rating_count,
  indoor, ac_available, open_hour, close_hour, safety_score
) VALUES
  ('a1000001-0001-4000-8000-000000000001', 'Star Kabab & Restaurant', 'food', 'Dhaka', 'Dhanmondi', 23.7465, 90.3762, 'Classic Dhaka kebab house', 300, 800, 4.3, 420, false, true, 11, 23, 82),
  ('a1000001-0001-4000-8000-000000000002', 'Beauty Boarding Cafe', 'cafe', 'Dhaka', 'Old Dhaka', 23.7104, 90.4074, 'Heritage cafe in a historic boarding house', 200, 500, 4.5, 310, true, true, 10, 22, 78),
  ('a1000001-0001-4000-8000-000000000003', 'Ahsan Manzil Museum', 'heritage', 'Dhaka', 'Old Dhaka', 23.7086, 90.4064, 'Pink Palace museum on the Buriganga', 50, 100, 4.6, 890, true, true, 9, 17, 85),
  ('a1000001-0001-4000-8000-000000000004', 'Lalbagh Fort', 'heritage', 'Dhaka', 'Lalbagh', 23.7190, 90.3882, 'Mughal fort complex', 50, 100, 4.5, 1200, false, false, 9, 17, 80),
  ('a1000001-0001-4000-8000-000000000005', 'Hatirjheel Lake Walk', 'park', 'Dhaka', 'Hatirjheel', 23.7698, 90.4251, 'Scenic urban lake and walkway', 0, 100, 4.4, 650, false, false, 6, 22, 88),
  ('a1000001-0001-4000-8000-000000000006', 'Gulshan Lake Park', 'park', 'Dhaka', 'Gulshan', 23.7925, 90.4078, 'Quiet lakeside park in Gulshan', 0, 50, 4.2, 380, false, false, 6, 21, 90),
  ('a1000001-0001-4000-8000-000000000007', 'New Market', 'shopping', 'Dhaka', 'Azimpur', 23.7335, 90.3888, 'Iconic Dhaka bazaar', 100, 3000, 4.1, 540, true, false, 9, 21, 75),
  ('a1000001-0001-4000-8000-000000000008', 'Jamuna Future Park', 'shopping', 'Dhaka', 'Bashundhara', 23.8135, 90.4285, 'Large modern mall', 200, 5000, 4.3, 2100, true, true, 10, 22, 92),
  ('a1000001-0001-4000-8000-000000000009', 'North End Coffee Roasters', 'cafe', 'Dhaka', 'Gulshan', 23.7808, 90.4125, 'Specialty coffee roastery', 250, 600, 4.6, 280, true, true, 8, 23, 90),
  ('a1000001-0001-4000-8000-000000000010', 'Sultan''s Dine', 'food', 'Dhaka', 'Banani', 23.7935, 90.4048, 'Popular biryani spot', 350, 900, 4.4, 520, true, true, 12, 23, 85),
  ('a1000001-0001-4000-8000-000000000011', 'Drik Gallery', 'art', 'Dhaka', 'Dhanmondi', 23.7468, 90.3845, 'Contemporary photography gallery', 100, 300, 4.5, 95, true, true, 10, 19, 88),
  ('a1000001-0001-4000-8000-000000000012', 'National Museum', 'culture', 'Dhaka', 'Shahbagh', 23.7380, 90.3925, 'Bangladesh National Museum', 50, 150, 4.4, 760, true, true, 9, 17, 86),
  ('a1000001-0001-4000-8000-000000000013', 'Sadarghat Riverfront', 'viewpoint', 'Dhaka', 'Old Dhaka', 23.7075, 90.4078, 'Busy Buriganga river port views', 0, 200, 4.0, 430, false, false, 6, 19, 70),
  ('a1000001-0001-4000-8000-000000000014', 'Bashundhara City Mall', 'shopping', 'Dhaka', 'Panthapath', 23.7505, 90.3888, 'Central Dhaka shopping complex', 150, 4000, 4.2, 1800, true, true, 10, 22, 85),
  ('a1000001-0001-4000-8000-000000000015', 'Kacchi Bhai', 'food', 'Dhaka', 'Mohammadpur', 23.7655, 90.3585, 'Famous kacchi biryani', 300, 700, 4.5, 890, true, false, 11, 23, 80),
  ('a1000001-0001-4000-8000-000000000016', 'Bahadur Shah Park', 'park', 'Dhaka', 'Motijheel', 23.7245, 90.4115, 'Historic park near old town', 0, 0, 4.1, 210, false, false, 6, 20, 78),
  ('a1000001-0001-4000-8000-000000000017', 'Level Five Rooftop', 'nightlife', 'Dhaka', 'Gulshan', 23.7812, 90.4155, 'Rooftop lounge with city views', 500, 2000, 4.3, 190, true, true, 17, 1, 88),
  ('a1000001-0001-4000-8000-000000000018', 'Hazrat Shahjalal Shrine Area', 'culture', 'Dhaka', 'Airport Road', 23.8485, 90.4025, 'Spiritual and cultural landmark area', 0, 200, 4.6, 340, false, false, 5, 21, 82),
  ('a1000001-0001-4000-8000-000000000019', 'Rayer Bazar Slaughterhouse Memorial', 'heritage', 'Dhaka', 'Mohammadpur', 23.7625, 90.3525, '1971 memorial site', 0, 50, 4.7, 180, false, false, 9, 17, 85),
  ('a1000001-0001-4000-8000-000000000020', 'Chawk Bazar Iftar Street', 'food', 'Dhaka', 'Old Dhaka', 23.7125, 90.4095, 'Legendary Ramadan street food market', 100, 500, 4.6, 620, false, false, 16, 20, 72),
  ('a1000001-0001-4000-8000-000000000021', 'Banani Bazaar', 'market', 'Dhaka', 'Banani', 23.7945, 90.4015, 'Local neighborhood market', 50, 800, 4.0, 150, true, false, 8, 21, 84),
  ('a1000001-0001-4000-8000-000000000022', 'Artisan Coffee', 'cafe', 'Dhaka', 'Dhanmondi', 23.7485, 90.3785, 'Cozy third-wave cafe', 200, 550, 4.5, 210, true, true, 8, 23, 88),
  ('a1000001-0001-4000-8000-000000000023', 'Kamalapur Railway Station View', 'viewpoint', 'Dhaka', 'Motijheel', 23.7305, 90.4255, 'Architectural landmark viewpoint', 0, 50, 4.2, 95, false, false, 6, 20, 76),
  ('a1000001-0001-4000-8000-000000000024', 'Baitul Mukarram Market', 'market', 'Dhaka', 'Motijheel', 23.7295, 90.4145, 'Market beside national mosque', 50, 1500, 4.1, 320, true, false, 9, 21, 80),
  ('a1000001-0001-4000-8000-000000000025', 'Uttara Lake Park', 'park', 'Dhaka', 'Uttara', 23.8755, 90.3985, 'Family-friendly lakeside park', 0, 100, 4.3, 280, false, false, 6, 21, 90)
ON CONFLICT (id) DO NOTHING;
