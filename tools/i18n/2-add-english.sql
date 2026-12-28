-- Step 2 of 2: English content. Run after the bilingual site is deployed (before that, the old site would list both languages).
-- Copies each Thai row (a draft stays a draft), swaps in the English words, and skips anything already translated, so it is safe to run again.

INSERT INTO ec_home (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, hero_heading, hero_text, hero_button, hit_heading, hit_text, works_heading, works_text, services_heading, services, behind_heading, behind_text, behind_image, behind_points, contact_heading, contact_phone, contact_messenger, contact_email, contact_address)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'Home',
  'Where stories become weapons',
  'An action-focused crew making films, series, short films and commercials, in control of every frame',
  'WATCH THE REEL',
  'If it doesn’t hit,
we don’t shoot.',
  'We don’t just “shoot”. We “build experiences” that hit the audience where they feel it',
  'Latest work',
  'Fresh clips from the set and the training room. Pick any clip on the timeline; its width is its real length',
  'From idea to images that hit hard',
  json_replace(t.services,
    '$[0].title', 'Films, Series, TV Drama', '$[0].text', 'Long-form action and drama you “feel”, not just watch', '$[0].image.alt', 'Two men face off beneath an expressway',
    '$[1].title', 'Short Films', '$[1].text', 'Intense storytelling in limited time that stays with the audience', '$[1].image.alt', 'An actor’s face layered over a tunnel of yellow light',
    '$[2].title', 'Commercials, Brand Videos', '$[2].text', 'Cinematic commercials that speak your brand’s language', '$[2].image.alt', 'Muay Thai sparring partners in the clinch at a boxing gym',
    '$[3].title', 'Music Videos and Content', '$[3].text', 'Online content with full-scale visuals', '$[3].image.alt', 'Two actors rehearse a weapon parry on training mats'),
  'Every powerful scene starts with doing it for real',
  'Wires, swords, crash mats and counting the beats until they land. We rehearse our own fight choreography and run our own workshops, so the force you see on screen is real',
  json_replace(t.behind_image, '$.alt', 'A stunt performer on wires flips in mid-air with a sword during a workshop'),
  '[{"strong":"Fierce, intense","text":"serious in every dimension"},{"strong":"Cinematic visuals","text":"at feature-film level"},{"strong":"Action and drama","text":"you can feel"},{"strong":"Clear mood & tone","text":"with a signature of our own"}]',
  'Got a story to tell? Let’s talk',
  t.contact_phone,
  t.contact_messenger,
  t.contact_email,
  '316/36 Adulyadet Rd., Mak Khaeng, Mueang Udon Thani, Udon Thani 41000'
FROM ec_home AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'home'
  AND NOT EXISTS (SELECT 1 FROM ec_home AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'Idea for action scene',
  json_set(t.featured_image, '$.alt', 'Two actors rehearse a weapon parry on training mats'),
  t.video_url,
  t.released,
  t.seconds,
  'An idea for an action scene: close-quarters fight choreography from the training room'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'idea-action-scene'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'Dynamic Muay Thai EP.01',
  json_set(t.featured_image, '$.alt', 'Muay Thai sparring partners in the clinch at a boxing gym'),
  t.video_url,
  t.released,
  t.seconds,
  'A video is more than moving images. It is the “language of the brand” speaking for you: sharp, clear and fierce in a way you can feel'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'dynamic-muaythai-ep01'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'The Impact of Emotion',
  json_set(t.featured_image, '$.alt', 'Two men face off beneath an expressway'),
  t.video_url,
  t.released,
  t.seconds,
  'We don’t just shoot. We create “moments” people remember. Every frame has rhythm, every scene has power and every story has meaning'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'impact'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'A Process Where We Control Every Frame',
  json_set(t.featured_image, '$.alt', 'An actor in a low-light scene beside a brick wall'),
  t.video_url,
  t.released,
  t.seconds,
  'What you see is no accident. This is what happens behind the camera, and this is our standard'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'every-frame'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'Workshop for Action Filmmakers',
  json_set(t.featured_image, '$.alt', 'A stunt performer on wires flips in mid-air with a sword'),
  t.video_url,
  t.released,
  t.seconds,
  'Behind every powerful scene is serious “hands-on” work. This workshop raises the bar for filmmakers'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'workshop'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  t.slug,
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'Where Stories Become Weapons',
  json_set(t.featured_image, '$.alt', 'An actor’s face layered over a tunnel of yellow light'),
  t.video_url,
  t.released,
  t.seconds,
  'Introducing Fight2Flim Production. Every frame is designed, every scene tells a story and every work is power driven by images'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug = 'stories-become-weapons'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = t.slug);

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  'the-police',
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'The Police (series), coming soon',
  json_set(t.featured_image, '$.alt', 'Cover of the series The Police'),
  t.video_url,
  t.released,
  t.seconds,
  'The Police, our new series, is coming soon. Follow our work, and please like and share to keep us going on the next film!'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug LIKE 'ซีรี่-the-police-%'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = 'the-police');

INSERT INTO ec_works (id, slug, status, created_at, updated_at, published_at, version, locale, translation_group, title, featured_image, video_url, released, seconds, excerpt)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20),
  'the-long-road',
  t.status,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  t.published_at,
  1,
  'en',
  t.translation_group,
  'The Long Road by team White Lotus',
  json_set(t.featured_image, '$.alt', 'Cover of the short film The Long Road'),
  t.video_url,
  t.released,
  t.seconds,
  'Pattaya Film Camp #4
The Long Road by team White Lotus
First prize winner'
FROM ec_works AS t
WHERE t.locale = 'th' AND t.deleted_at IS NULL AND t.slug LIKE 'the-long-road-%'
  AND NOT EXISTS (SELECT 1 FROM ec_works AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group)
  AND NOT EXISTS (SELECT 1 FROM ec_works AS s WHERE s.locale = 'en' AND s.slug = 'the-long-road');

INSERT INTO _emdash_taxonomy_defs (id, name, label, label_singular, hierarchical, collections, locale, translation_group)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), t.name, 'Categories', 'Category', t.hierarchical, t.collections, 'en', t.translation_group
FROM _emdash_taxonomy_defs AS t
WHERE t.locale = 'th' AND t.name = 'category'
  AND NOT EXISTS (SELECT 1 FROM _emdash_taxonomy_defs AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group);

INSERT INTO taxonomies (id, name, slug, label, data, locale, translation_group, sort_order)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), t.name, t.slug,
  CASE t.slug WHEN 'film-series' THEN 'Films, Series, TV Drama' WHEN 'short-film' THEN 'Short Films' WHEN 'commercial' THEN 'Commercials, Brand Videos' WHEN 'mv' THEN 'Music Videos' WHEN 'content' THEN 'Content' END,
  t.data, 'en', t.translation_group, t.sort_order
FROM taxonomies AS t
WHERE t.locale = 'th' AND t.name = 'category' AND t.slug IN ('film-series', 'short-film', 'commercial', 'mv', 'content')
  AND NOT EXISTS (SELECT 1 FROM taxonomies AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group);

INSERT INTO _emdash_menus (id, name, label, locale, translation_group)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), t.name, 'Main menu', 'en', t.translation_group
FROM _emdash_menus AS t
WHERE t.locale = 'th' AND t.name = 'primary'
  AND NOT EXISTS (SELECT 1 FROM _emdash_menus AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group);

INSERT INTO _emdash_menu_items (id, menu_id, sort_order, type, custom_url, label, target, locale, translation_group)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), en.id, t.sort_order, t.type, t.custom_url,
  CASE t.custom_url WHEN '/#works' THEN 'Work' WHEN '/#services' THEN 'Services' WHEN '/#behind' THEN 'Behind' WHEN '/#contact' THEN 'Contact' ELSE t.label END,
  t.target, 'en', t.translation_group
FROM _emdash_menu_items AS t
JOIN _emdash_menus AS th ON th.id = t.menu_id AND th.name = 'primary' AND th.locale = 'th'
JOIN _emdash_menus AS en ON en.name = 'primary' AND en.locale = 'en'
WHERE t.parent_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM _emdash_menu_items AS e WHERE e.locale = 'en' AND e.translation_group = t.translation_group);

-- The admin calls a published entry a draft unless it points to a live revision, so give each new one its first.
INSERT INTO revisions (id, collection, entry_id, data)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), 'works', id,
  json_object('title', title, 'featured_image', json(featured_image), 'video_url', video_url, 'released', released, 'seconds', seconds, 'excerpt', excerpt)
FROM ec_works
WHERE locale = 'en' AND status = 'published' AND live_revision_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM revisions AS r WHERE r.collection = 'works' AND r.entry_id = ec_works.id);

UPDATE ec_works SET live_revision_id = (SELECT max(r.id) FROM revisions AS r WHERE r.collection = 'works' AND r.entry_id = ec_works.id)
WHERE locale = 'en' AND status = 'published' AND live_revision_id IS NULL;

INSERT INTO revisions (id, collection, entry_id, data)
SELECT '01MAYE' || substr(upper(hex(randomblob(10))), 1, 20), 'home', id,
  json_object('title', title, 'hero_heading', hero_heading, 'hero_text', hero_text, 'hero_button', hero_button,
    'hit_heading', hit_heading, 'hit_text', hit_text, 'works_heading', works_heading, 'works_text', works_text,
    'services_heading', services_heading, 'services', json(services), 'behind_heading', behind_heading, 'behind_text', behind_text,
    'behind_image', json(behind_image), 'behind_points', json(behind_points), 'contact_heading', contact_heading,
    'contact_phone', contact_phone, 'contact_messenger', contact_messenger, 'contact_email', contact_email, 'contact_address', contact_address)
FROM ec_home
WHERE locale = 'en' AND status = 'published' AND live_revision_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM revisions AS r WHERE r.collection = 'home' AND r.entry_id = ec_home.id);

UPDATE ec_home SET live_revision_id = (SELECT max(r.id) FROM revisions AS r WHERE r.collection = 'home' AND r.entry_id = ec_home.id)
WHERE locale = 'en' AND status = 'published' AND live_revision_id IS NULL;
