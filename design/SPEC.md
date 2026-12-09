# Tend — full app spec (v2: real photos, Bangladesh, BDT)

Root (write artboards here): C:\Users\Echologyx\AppData\Local\Temp\claude\4dbf1a863b8241e0\74206ee6-5034-40a1-b704-740491bd84f3\scratchpad\tend\project\
Every artboard: 390×844 phone, same skeleton/helmet/classes as the existing files (Today.dc.html is the reference). Keep the design language exactly: Pine Ink #10261F, Pine #1D3B30, Sage Mist #E8ECE4 ground, Paper #FFFFFF cards, Marigold #F3B33D (care/CTA), Marigold-20 #FBE7BC, Lilac #C3B4F4 (Sense AI ONLY), Persimmon #C2441F (overdue/end/destructive only), Lichen #4F5E57 secondary text, hairlines #E3E8DF / #C9D2C5, dark-surface muted #A9BDB3. Display = Bricolage Grotesque (class d), UI = Instrument Sans, data/times/IDs = DM Mono (class m). Top padding 56px, side gutters 16–20px, floating dark dock at bottom:22px on main-tab screens (Today / Journal / Sense / Vets / Shop; active tab = marigold circle; all tabs icon-only with aria-label, KAN-101). No fake status bars, no emoji, inline stroke SVG icons, real <button>/<a href>/<input>+<label>.

## Font link (superseded: Noto Sans Bengali was removed in Dec 2026 — the app is English only and ৳ uses the system fallback)
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&amp;family=Instrument+Sans:wght@400..700&amp;family=DM+Mono:wght@400;500&amp;family=Noto+Sans+Bengali:wght@400..700&amp;display=swap" rel="stylesheet">
Stacks: body 'Instrument Sans','Noto Sans Bengali',system-ui,sans-serif · .d 'Bricolage Grotesque','Noto Sans Bengali',sans-serif · .m 'DM Mono','Noto Sans Bengali',ui-monospace,monospace

## Photos (use the url VERBATIM in <img src>; object-fit:cover; display:block; give alt text)
pet-mishti (Mishti, grey British Shorthair lying, copper eyes)   /_blob/18129d8f276174583fc863f2ba7eac9f   object-position 50% 35%
pet-mishti-2 (Mishti, sitting, front-facing)                      /_blob/58ed3bab44046e8185493339753e09f2   50% 30%
pet-lalu (Lalu, beagle smiling close-up)                          /_blob/2649ccc4bfbed6ebcaac91a4d5b01dbd   50% 40%
pet-lalu-2 (Lalu, beagle full body sitting outdoors)              /_blob/ee121890c48f41a5e931079c32dd5684   50% 40%
pet-tia (Tia, green budgie, dark bg)                              /_blob/b71b24622559f378a0442c2419918355   50% 40%
species-rabbit                                                    /_blob/5741c5a36352b74b2c3e475b8dd49bee
species-fish (goldfish, black bg)                                 /_blob/901f229963bcfa7a62f1bb5196f672f3
species-reptile (leopard gecko)                                   /_blob/0043b57c937be0cbf77ed70d278888cc
species-hamster                                                   /_blob/b497dc86c666fdf3954f28dd8ddfdc8c
vet-farhana (Dr. Farhana Rahman, white coat, red backdrop)        /_blob/968e68712d535fe573d33b47946767bb   50% 15%
vet-sadia (Dr. Sadia Karim, lab coat, outdoors)                   /_blob/677d3a269ee8eb59e6f1588843fb214e   50% 18%
vet-tanvir (Dr. Tanvir Hossain, glasses, stethoscope)             /_blob/fdd9d93399732253d9ca35bb6fc6d81d   50% 20%
vet-imran (Dr. Imran Chowdhury, beard, stethoscope)               /_blob/9b8f27ba75efb197c640b9925d8dd200   50% 18%
owner-nusrat (Nusrat Jahan, owner, red/green outfit)              /_blob/69aae2325839de1bbad6641b897d77c4   50% 25%
member-arif (Arif Hasan, household member, smiling)               /_blob/650c69be6722caef0a8a2e79d551fec1   50% 30%
hero-welcome (woman kissing golden dog, golden light)             /_blob/01cd670765d35febda12388b7b7b40f9
hero-cat-woman (woman carrying cat on porch)                      /_blob/f9ec2c5de84725645e8ea22d492e9659
vet-exam (white cat being examined, gloved hands)                 /_blob/e6799ae1e13003df6a030deef12490dd
product-kibble (dry food close-up)                                /_blob/a5db5394ed7ef5852d63922840845fe9
lifestyle-eating (orange cat eating from bowl)                    /_blob/02c0ac1c049e1c8247104aa5d3e4a149
groom-brush (wooden brush on puppy)                               /_blob/fe95101f843d5e53d9bc516013e58758
product-firstaid (green first aid bag)                            /_blob/0c9a572f0d6d82749fa44e5af7681052
product-bed (cat asleep in fluffy donut bed)                      /_blob/2ee7b9e244a08934444783905ad1517d
product-scratcher (cat on cactus scratching post)                 /_blob/8c83ad46ac76d6fd306633c165aa554e
product-pills (assorted tablets/capsules)                         /_blob/7d0a6f58195087223118b080bcc71859
product-supplement (beige capsules from white bottle)             /_blob/44cbe18df39ec93bd27148ea2756c131
product-treats (bone treats on pink)                              /_blob/54d330782cba31d9f770c0b52123029c
clinic-stethoscope (burgundy stethoscope on white)                /_blob/97993d89d175064ec542bd9203bde77f
delivery-rider (scooter courier at night, motion)                 /_blob/cf5514dfd25bcf943f8e0ab11a7df8f1
membership-hero (cat and dog lying in grass)                      /_blob/69689a28b32cc8e802cc3bd81cb178ee
play-scratch (kitten on scratch post)                             /_blob/6de13c95bce8970a991782b12761584a
product-dental (plain white tube, grey studio)                    /_blob/87999754119adae0ce868335f0477896
Text on a photo: put it in a solid chip/card, or use a legibility scrim (linear-gradient transparent → rgba(16,38,31,.78)) behind it — never a decorative gradient wash.

## People, pets, places (Bangladesh)
Owner: Nusrat Jahan (owner-nusrat). Household member: Arif Hasan (member-arif). Home: House 27, Road 9A, Dhanmondi, Dhaka 1209. Phone shown masked: +880 17•• •••482.
Pets: Mishti — British Shorthair, female, spayed, born 12 Mar 2023 (3 yrs 8 mo), 4.6 kg, blue coat, allergy: chicken protein, microchip 985 112 004 337 219, diet wet AM / dry PM 40 g.
      Lalu — Beagle, male, 5 yrs, 11.2 kg, walks 07:00 & 18:00.   Tia — Budgerigar, 2 yrs, 34 g.
Vets: Dr. Farhana Rahman — Feline medicine · 11 yrs · DVM, Bangladesh Agricultural University · ★ 4.9 · 312 reviews · saw Mishti in Aug.
      Dr. Tanvir Hossain — Nutrition · 8 yrs.   Dr. Sadia Karim — Behaviour · 6 yrs.   Dr. Imran Chowdhury — Surgery & dental · 14 yrs.
Clinic: Tend Partner Clinic, Road 27, Dhanmondi (clinic visits).  Courier: "Tend Express".
Now: Saturday 28 Nov 2026, 17:42. Rabies booster due 07 Dec (last 07 Dec 2025) → clinic visit booked Sat 6 Dec 10:30 with Dr. Farhana Rahman at Tend Partner Clinic. Today's video consult (Dr. Farhana): early gingivitis → Enzymatic Dental Gel nightly 21:00 for 4 weeks, re-check 03 Jan.
Today's routine (Mishti): 07:30 breakfast ✓, 09:00 litter ✓, 12:00 play ✓, 14:30 litter ✓, 18:30 dinner (next, 40 g dry), 21:00 dental gel, 22:30 litter. "4 of 7 done".

## Money — BDT, written ৳2,450 (no space, comma thousands)
Salmon & Pea Adult Dry: 800 g ৳1,150 · 2 kg ৳2,450 · 4 kg ৳4,600 (auto-replenish −10%: 2 kg → ৳2,205). Enzymatic Dental Gel 70 g ৳850. Pet First Aid Kit ৳1,450. Calming Donut Bed ৳2,800. Cactus Scratching Post ৳1,950. Omega-3 Skin & Coat 60 caps ৳1,200. Bone Treats (Lalu) 300 g ৳450. Multivitamin 90 tabs ৳650.
Delivery inside Dhaka ৳60, free for Plus members over ৳1,500. Video consult ৳600 (included in Plus, 2/month). Clinic visit ৳1,000; rabies vaccine ৳500.
Membership: Essentials free · Plus ৳499/month or ৳4,990/year · Pack ৳999/month or ৳9,990/year. Plus = up to 4 pets, Sense AI, 2 live vet consults/month, 10% off shop. Pack = unlimited pets, 4 consults, priority booking, 15% off.
Payment options (text labels only, no logos): bKash, Nagad, Card (Visa •••• 4421), Cash on delivery.

## Screens, rows and links (file → what it is)
Row 1 Welcome & onboarding: Welcome, SignUp, Onboarding, OnboardBasics, OnboardHealth, OnboardRoutine, Passport
Row 2 Daily care: Today, LogMeal, Notifications, Routine, Journal, Health, MyPets
Row 3 Sense & vet care: Sense, SenseChat, Vets, VetProfile, Booked, WaitingRoom, Live, ConsultSummary
Row 4 Shop: Shop, Category, Product, Cart, Checkout, OrderTracking
Row 5 Account: Profile, NotificationSettings, Membership
Links (href = "<File>.dc.html"): Welcome→SignUp→Onboarding→OnboardBasics→OnboardHealth→OnboardRoutine→Passport→Today.
Today: pet avatar→Passport, bell→Notifications, owner avatar→Profile, "Mark done"/Food→LogMeal, "4 of 7"→Routine, Sense card→Sense, "+"→Onboarding.
Journal→Health ("Health records"). Profile→MyPets, NotificationSettings, Membership. Sense chips→SenseChat; Sense "Book"→VetProfile.
Vets featured "Start video consult"→WaitingRoom; vet rows→VetProfile. VetProfile→Booked→Today. WaitingRoom→Live; Live end→ConsultSummary; ConsultSummary "Order gel"→Cart.
Shop categories→Category; products→Product; bag→Cart. Product→Cart→Checkout→OrderTracking→Today. Membership CTA→Today.
