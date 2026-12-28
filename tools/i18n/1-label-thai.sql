-- Step 1 of 2: EmDash stored the Thai content as 'en', its default before the site had languages. Relabel it 'th'.
-- Run before deploying the bilingual site; the old site ignores the label. Once a Thai home entry exists every
-- statement does nothing, so a second run cannot touch real English content. ec_home stays last for that reason.

UPDATE ec_works SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE _emdash_menus SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE _emdash_menu_items SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE taxonomies SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE _emdash_taxonomy_defs SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE _emdash_bylines SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE _emdash_media_usage_sources SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE content_taxonomies SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
UPDATE ec_home SET locale = 'th' WHERE locale = 'en' AND NOT EXISTS (SELECT 1 FROM ec_home WHERE locale = 'th');
