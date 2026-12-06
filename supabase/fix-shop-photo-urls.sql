-- Fix shop photo URLs: replace full Google Places URLs (which contain the API key)
-- with safe proxy paths that keep the key server-side.
--
-- Run this in Supabase SQL Editor ONCE to clean the 55 existing records.

UPDATE public.shops
SET photo_url = '/api/place-photo?ref=' || substring(photo_url from 'photoreference=([^&]+)')
WHERE photo_url LIKE '%maps.googleapis.com/maps/api/place/photo%'
  AND photo_url LIKE '%photoreference=%';

-- Verify: no rows should still contain the API key after this runs
-- SELECT count(*) FROM public.shops WHERE photo_url LIKE '%key=%';
