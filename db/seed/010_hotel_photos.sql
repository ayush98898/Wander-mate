-- The hotels' own photos for Taj Ganges and the eight hotels in 009, in place
-- of WanderMate's Varanasi photos. Copied from each hotel's photo gallery on
-- its Trip.com listing (hotel-supplied photos only, no guest uploads).
--
-- TO CONFIRM WITH EACH HOTEL before production: permission to use these
-- photos (or better ones they send), and which room type each room photo
-- shows. Where the listing did not say, the room photos are a best guess.
--
-- Earlier seeds have already loaded on preview databases and do not run
-- again, so this file sets the photos with UPDATEs. Preview databases only.

BEGIN;

-- taj-ganges
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/taj-ganges/hotel-and-gardens.jpg", "alt": "Taj Ganges seen across its gardens and pool"}, {"type": "image", "src": "/images/hotels/taj-ganges/pool.jpg", "alt": "The swimming pool, lined with sun loungers"}, {"type": "image", "src": "/images/hotels/taj-ganges/lobby-lounge.jpg", "alt": "The lobby lounge, with a large tapestry on the wall"}, {"type": "image", "src": "/images/hotels/taj-ganges/restaurant.jpg", "alt": "The all-day restaurant and its open kitchen"}, {"type": "image", "src": "/images/hotels/taj-ganges/bar.jpg", "alt": "The bar, with red banquettes and a wooden counter"}, {"type": "image", "src": "/images/hotels/taj-ganges/courtyard.jpg", "alt": "A walled courtyard set with rose petals"}]'::jsonb WHERE slug = 'taj-ganges';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/taj-ganges/superior-room.jpg", "alt": "A twin room with an arched window seat"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'taj-ganges' AND rt.slug = 'superior-room';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/taj-ganges/deluxe-room.jpg", "alt": "A king room with arched windows"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'taj-ganges' AND rt.slug = 'deluxe-room';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/taj-ganges/executive-suite.jpg", "alt": "A king bed with a padded headboard"}, {"type": "image", "src": "/images/hotels/taj-ganges/executive-suite-lounge.jpg", "alt": "A lounge chair and lamps in the suite"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'taj-ganges' AND rt.slug = 'executive-suite';

-- suryauday-haveli
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/suryauday-haveli/haveli-at-dusk.jpg", "alt": "The haveli lit up on Shivala Ghat at dusk"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/courtyard.jpg", "alt": "The courtyard at night, set with dining tables"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/rooftop-table.jpg", "alt": "A rooftop table looking over the Ganga"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/sunrise-yoga.jpg", "alt": "Yoga on the terrace at sunrise"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/bedroom.jpg", "alt": "A bedroom in the haveli"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/courtyard-gallery.jpg", "alt": "The gallery around the courtyard, lit at night"}]'::jsonb WHERE slug = 'suryauday-haveli';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/suryauday-haveli/heritage-room.jpg", "alt": "A heritage room in the haveli"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'suryauday-haveli' AND rt.slug = 'heritage-double';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/suryauday-haveli/shivala-suite.jpg", "alt": "The bedroom of the suite"}, {"type": "image", "src": "/images/hotels/suryauday-haveli/shivala-suite-sitting.jpg", "alt": "The suite''s sitting room"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'suryauday-haveli' AND rt.slug = 'shivala-suite';

-- guleria-kothi
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/guleria-kothi/facade.jpg", "alt": "The carved sandstone facade of Guleria Kothi"}, {"type": "image", "src": "/images/hotels/guleria-kothi/courtyard.jpg", "alt": "The marble courtyard with a basin of rose petals"}, {"type": "image", "src": "/images/hotels/guleria-kothi/library.jpg", "alt": "The library lounge"}, {"type": "image", "src": "/images/hotels/guleria-kothi/bedroom.jpg", "alt": "A bedroom with doors onto a balcony"}, {"type": "image", "src": "/images/hotels/guleria-kothi/library-corner.jpg", "alt": "A reading corner in the library"}, {"type": "image", "src": "/images/hotels/guleria-kothi/sitting-area.jpg", "alt": "A sitting area in one of the rooms"}]'::jsonb WHERE slug = 'guleria-kothi';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/guleria-kothi/courtyard-room.jpg", "alt": "A room in the kothi"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'guleria-kothi' AND rt.slug = 'courtyard-room';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/guleria-kothi/deluxe-river-view.jpg", "alt": "A bedroom with balcony doors and red curtains"}, {"type": "image", "src": "/images/hotels/guleria-kothi/deluxe-river-view-sitting.jpg", "alt": "The sitting area"}, {"type": "image", "src": "/images/hotels/guleria-kothi/bathroom.jpg", "alt": "The bathroom"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'guleria-kothi' AND rt.slug = 'deluxe-river-view';

-- hotel-ganges-view
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/hotel-ganges-view/terrace.jpg", "alt": "The terrace, with a temple spire beyond"}, {"type": "image", "src": "/images/hotels/hotel-ganges-view/courtyard.jpg", "alt": "The courtyard with its wooden balconies"}, {"type": "image", "src": "/images/hotels/hotel-ganges-view/hall.jpg", "alt": "The hall with a checkered floor and paintings"}, {"type": "image", "src": "/images/hotels/hotel-ganges-view/sitting-room.jpg", "alt": "Paintings and antique chairs in a sitting room"}]'::jsonb WHERE slug = 'hotel-ganges-view';

-- hotel-surya-kaiser-palace
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/palace-at-dusk.jpg", "alt": "The palace lit up at dusk"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/lawn-and-fountain.jpg", "alt": "The white facade above the lawn and fountain"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/garden-path.jpg", "alt": "A garden path between the palms"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/garden-lounge.jpg", "alt": "The garden lounge"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/restaurant.jpg", "alt": "The glass-walled restaurant"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/pool.jpg", "alt": "The swimming pool"}]'::jsonb WHERE slug = 'hotel-surya-kaiser-palace';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/garden-wing-room.jpg", "alt": "A twin room with a balcony onto the trees"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/garden-wing-room-balcony.jpg", "alt": "A room opening onto a balcony"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'hotel-surya-kaiser-palace' AND rt.slug = 'garden-wing-room';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/heritage-wing-room.jpg", "alt": "A twin room with a balcony"}, {"type": "image", "src": "/images/hotels/hotel-surya-kaiser-palace/heritage-wing-room-2.jpg", "alt": "A twin room with a writing desk"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'hotel-surya-kaiser-palace' AND rt.slug = 'heritage-wing-room';

-- palace-on-ganges
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/palace-on-ganges/rooftop-breakfast.jpg", "alt": "Breakfast on the rooftop above the Ganga"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/corridor.jpg", "alt": "A corridor hung with paintings"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/staircase.jpg", "alt": "The staircase"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/rooftop-at-night.jpg", "alt": "The rooftop restaurant at night"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/carved-chair.jpg", "alt": "A carved chair beside a bookcase"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/garden-restaurant.jpg", "alt": "The restaurant, decorated like a garden"}]'::jsonb WHERE slug = 'palace-on-ganges';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/palace-on-ganges/heritage-room.jpg", "alt": "A heritage room with a carved headboard"}, {"type": "image", "src": "/images/hotels/palace-on-ganges/heritage-room-2.jpg", "alt": "A room with a painted headboard"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'palace-on-ganges' AND rt.slug = 'themed-heritage-room';

-- taj-nadesar-palace
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/taj-nadesar-palace/palace-at-dusk.jpg", "alt": "Nadesar Palace lit up at dusk, above the pool"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/lawn-through-arch.jpg", "alt": "The palace lawn seen through a stone arch"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/garden-pool.jpg", "alt": "The gardens reflected in a still pool"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/marble-hall.jpg", "alt": "A hall with a black and white marble floor"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/dinner-by-the-fire.jpg", "alt": "A dinner table set by a fire on the terrace"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/formal-gardens.jpg", "alt": "The formal gardens"}]'::jsonb WHERE slug = 'taj-nadesar-palace';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/taj-nadesar-palace/palace-suite.jpg", "alt": "A suite with a canopied bed"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/palace-suite-2.jpg", "alt": "A canopied bed in another suite"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/palace-suite-sitting.jpg", "alt": "A suite''s sitting and dining room"}, {"type": "image", "src": "/images/hotels/taj-nadesar-palace/palace-suite-bath.jpg", "alt": "A bath strewn with rose petals"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'taj-nadesar-palace' AND rt.slug = 'palace-suite';

-- doubletree-varanasi
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/doubletree-varanasi/rooftop-pool.jpg", "alt": "The rooftop pool at dusk"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/lobby.jpg", "alt": "The double-height lobby"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/hotel.jpg", "alt": "The hotel at sunset"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/lobby-cafe.jpg", "alt": "The lobby café"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/restaurant.jpg", "alt": "The all-day restaurant"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/bar.jpg", "alt": "The bar"}]'::jsonb WHERE slug = 'doubletree-varanasi';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/doubletree-varanasi/guest-room-king.jpg", "alt": "A guest room with a king bed"}, {"type": "image", "src": "/images/hotels/doubletree-varanasi/bathroom.jpg", "alt": "The bathroom, with a walk-in shower"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'doubletree-varanasi' AND rt.slug = 'guest-room-king';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/doubletree-varanasi/bathroom-bath.jpg", "alt": "A bathroom with a bathtub"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'doubletree-varanasi' AND rt.slug = 'guest-room-twin';

-- radisson-varanasi
UPDATE properties SET media = '[{"type": "image", "src": "/images/hotels/radisson-varanasi/hotel-at-dusk.jpg", "alt": "Radisson Hotel Varanasi at dusk"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/atrium-lobby.jpg", "alt": "The atrium lobby"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/lawn.jpg", "alt": "The lawn"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/restaurant.jpg", "alt": "The restaurant, under blue glass lamps"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/bar.jpg", "alt": "The bar"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/lounge.jpg", "alt": "The lounge"}]'::jsonb WHERE slug = 'radisson-varanasi';
UPDATE room_types rt SET media = '[{"type": "image", "src": "/images/hotels/radisson-varanasi/superior-room.jpg", "alt": "A superior room with a king bed"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/superior-room-twin.jpg", "alt": "A superior room with twin beds"}, {"type": "image", "src": "/images/hotels/radisson-varanasi/bathroom.jpg", "alt": "The bathroom"}]'::jsonb FROM properties p
 WHERE p.id = rt.property_id AND p.slug = 'radisson-varanasi' AND rt.slug = 'superior-room';

COMMIT;
