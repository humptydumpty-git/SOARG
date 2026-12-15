-- Remove the illustrative sample inventory now that the client is uploading real listings.
-- Only rows explicitly flagged is_demo are touched; live client listings are preserved.
delete from public.tlinecars_listings where is_demo = true;
