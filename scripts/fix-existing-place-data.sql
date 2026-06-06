-- Fix cover_image for existing places (set category-based Unsplash URLs)
UPDATE places SET cover_image = CASE category
  WHEN 'food'       THEN 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop'
  WHEN 'cafe'       THEN 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop'
  WHEN 'heritage'   THEN 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=400&h=300&fit=crop'
  WHEN 'art'        THEN 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=300&fit=crop'
  WHEN 'shopping'   THEN 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop'
  WHEN 'park'       THEN 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop'
  WHEN 'nightlife'  THEN 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop'
  WHEN 'adventure'  THEN 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop'
  WHEN 'culture'    THEN 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=300&fit=crop'
  WHEN 'market'     THEN 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&h=300&fit=crop'
  WHEN 'viewpoint'  THEN 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop'
  ELSE 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop'
END
WHERE cover_image IS NULL
   OR cover_image LIKE '%images.unsplash.com%';

-- Fix address for existing places that have area but no address
UPDATE places SET address = area || ', Dhaka'
WHERE address IS NULL AND area IS NOT NULL;
