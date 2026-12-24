insert into public.ideas values
('1','EcoTrack - Sustainable Living App','An app that helps users track and reduce their carbon footprint through daily lifestyle choices. Features include carbon calculator, eco-challenges, and community sharing.','Mobile App','1','John Creator',50000,15000,'2023-11-15T10:30:00Z','https://images.pexels.com/photos/3698534/pexels-photo-3698534.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['sustainability','mobile','lifestyle','eco-friendly'],'prototype'),
('2','HealthBuddy - AI Health Assistant','An AI-powered health assistant that provides personalized health recommendations, medication reminders, and connects users with healthcare professionals.','Healthcare','3','Maria Health',75000,45000,'2023-10-20T14:45:00Z','https://images.pexels.com/photos/8376566/pexels-photo-8376566.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['healthcare','AI','wellness','telemedicine'],'mvp'),
('3','LocalEats - Support Local Restaurants','A platform connecting food enthusiasts with local, independent restaurants. Features include discovery, reviews, and special deals from nearby establishments.','Food & Beverage','4','Alex Foodie',35000,8000,'2023-12-05T09:15:00Z','https://images.pexels.com/photos/696218/pexels-photo-696218.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['food','local business','hospitality','community'],'concept'),
('4','LearnQuest - Interactive Educational Platform','An interactive learning platform that gamifies education for K-12 students. The platform adapts to each student''s learning style and pace.','Education','5','Emily Educator',60000,42000,'2023-09-10T11:20:00Z','https://images.pexels.com/photos/4260482/pexels-photo-4260482.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['education','e-learning','edtech','children'],'growth'),
('5','RemoteCollab - Virtual Team Workspace','A virtual workspace platform designed for remote teams, featuring real-time collaboration tools, project management, and team-building activities.','Productivity','6','David Developer',55000,25000,'2023-10-30T16:10:00Z','https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['remote work','collaboration','productivity','saas'],'prototype'),
('6','GreenCommute - Sustainable Transportation Network','A platform that encourages and facilitates sustainable commuting options, including carpooling, bike-sharing, and public transit optimization.','Transportation','7','Lisa Commuter',40000,12000,'2023-11-25T13:50:00Z','https://images.pexels.com/photos/210182/pexels-photo-210182.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',array['transportation','sustainability','urban mobility','sharing economy'],'concept');
insert into public.categories (id,name) values (1,'Bracelets'),(2,'Earrings'),(3,'Necklaces'),(4,'Pendants'),(5,'Rings');
insert into public.products (id,name,short_description,description,price,sale_price,sku,stock,is_featured,tags,category_id) values
(101,'Sutrama Serpent Flow Ring','A coiled serpent set in green and white','A serpent curls around the finger, its body lined with green and clear stones.',420,null,'YR-R-101',8,true,'serpent,ring,green',5),
(102,'Serpent Embrace Wrap Ring','An open wrap ring with a pear-shaped stone','Sculpted scales wrap the finger and meet at a single pear-shaped stone.',360,310,'YR-R-102',6,true,'serpent,ring,wrap',5),
(103,'Nayra Ring','A dark stone held by twisting branches','A dark stone sits in a setting of coiled branches with an antique finish.',480,null,'YR-R-103',4,false,'ring,antique',5),
(104,'Elarin Hoops','Slim serpent hoops covered in small stones','A pair of long serpent hoops, set with small clear stones from head to tail.',290,null,'YR-E-104',10,true,'serpent,hoops',2),
(105,'Naga Ear Climber','A serpent that climbs the ear','A serpent with green eyes loops through and around the lobe.',240,null,'YR-E-105',7,false,'serpent,climber',2),
(106,'Velora Serpent Necklace','A white-stone serpent with a red center','A flowing serpent covered in clear stones, curled around a red center stone.',540,495,'YR-N-106',5,true,'serpent,necklace,red',3),
(107,'Emerelle Coiled Serpent Necklace','A cobra guarding a green stone','A raised cobra holds a green stone at its hood, on a fine chain.',610,null,'YR-N-107',4,true,'serpent,necklace,cobra',3),
(108,'Aurelith Eternal Coil Pendant','One continuous serpent coil','A smooth serpent folded into a single unbroken coil, worn on a fine chain.',380,null,'YR-P-108',9,true,'serpent,pendant',4),
(109,'Crescent Halo Pendant','Three crescents inside a round frame','Graduated crescents set with small stones, inside a polished round frame.',330,null,'YR-P-109',8,false,'pendant,crescent',4),
(110,'Uragara Dragon Bangle','A dragon bangle set with oval stones','A dragon curves around the wrist, its back lined with oval stones.',720,null,'YR-B-110',3,true,'dragon,bangle',1),
(111,'Sovara Serpent Bangle','An open bangle with a serpent clasp','A slim open bangle where a small serpent coils across the center.',340,null,'YR-B-111',6,false,'serpent,bangle',1),
(112,'Tara Line Bracelet','A straight line of clear stones','A flexible bracelet with a single row of square-set clear stones.',560,null,'YR-B-112',5,false,'line,bracelet',1),
(113,'Dorje Rope Stack','Twisted rope bangles worn together','A stack of slim twisted bangles that move with the wrist.',280,null,'YR-B-113',10,false,'stack,bangle',1),
(114,'Mandala Cuff Pair','Two patterned cuffs with small stones','A matching pair of cuffs with engraved panels and small colored stones.',450,null,'YR-B-114',4,false,'cuff,pair',1);
insert into public.product_images (id,product_id,url,alt_text,is_primary) values
(1,101,'/catalog/ring-sutrama.webp','Sutrama Serpent Flow Ring',true),
(2,101,'/catalog/ring-sutrama-worn.webp','Sutrama Serpent Flow Ring worn on a hand',false),
(3,102,'/catalog/ring-embrace.webp','Serpent Embrace Wrap Ring',true),
(4,103,'/catalog/ring-nayra.webp','Nayra Ring',true),
(5,104,'/catalog/earring-elarin.webp','Elarin Hoops',true),
(6,105,'/catalog/earring-climber.webp','Naga Ear Climber',true),
(7,106,'/catalog/necklace-velora.webp','Velora Serpent Necklace',true),
(8,107,'/catalog/necklace-emerelle.webp','Emerelle Coiled Serpent Necklace',true),
(9,108,'/catalog/pendant-aurelith.webp','Aurelith Eternal Coil Pendant',true),
(10,109,'/catalog/pendant-crescent.webp','Crescent Halo Pendant',true),
(11,110,'/catalog/bracelet-uragara.webp','Uragara Dragon Bangle',true),
(12,111,'/catalog/bracelet-sovara.webp','Sovara Serpent Bangle',true),
(13,112,'/catalog/bracelet-line.webp','Tara Line Bracelet',true),
(14,113,'/catalog/bracelet-rope.webp','Dorje Rope Stack',true),
(15,114,'/catalog/bracelet-mandala.webp','Mandala Cuff Pair',true);
