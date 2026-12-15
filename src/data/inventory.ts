import { MachineryItem } from '../types';

export const INVENTORY_ITEMS: MachineryItem[] = [
  {
    id: 'ry-pro-185',
    name: 'RY-Pro 185 Heavy Master 4WD Tractor',
    model: 'RY-185-HD',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 890000,
    hpRating: 185,
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'High-Torque Heavy Tillage Workhorse Built for Botswana Soil',
    shortDescription: '185HP Turbocharged 6-Cylinder with Tropical Heavy Cooling & Cat III 3-Point Hitch. Purpose-engineered for deep ripping and heavy discing in commercial grain zones.',
    overview: 'The RY-Pro 185 Heavy Master is engineered specifically for southern African conditions, featuring an oversized desert radiator, dual cyclonic air pre-cleaner, and an ultra-robust mechanical front-wheel drive (MFWD) axle. Delivers massive low-RPM lugging power required for heavy clay soils in Pandamatenga and hardveld terrain.',
    keyFeatures: [
      '6.7L Turbocharged Intercooled 6-Cylinder Diesel (185 HP / 780 Nm)',
      '18F x 6R Heavy Duty PowerShift Transmission with Electro-Hydraulic Shuttle',
      'High-Capacity 115 L/min Closed-Center Hydraulic Load Sensing Pump',
      'Pressurized Air-Conditioned Cab with HEPA Dust Micron Filtration',
      'Dual Auxiliary Fuel Tanks (Total 360L) for all-day non-stop field work',
      'Heavy Cast-Iron Rear Wheel Ballast Package Included'
    ],
    idealFor: 'Commercial Sorghum & Maize in Pandamatenga, Barolong Farms & Heavy Rip operations',
    suitableCrops: ['Sorghum', 'Maize', 'Sunflower', 'Soybeans', 'Winter Wheat'],
    specs: {
      engine: 'Tier 3 Heavy Mechanical Diesel, 6.7L Turbo Intercooled',
      cylinders: 6,
      displacement: '6,700 cc',
      fuelTankCapacity: '360 Litres',
      transmission: 'PowerShift 18 x 6 with Auto-Clutch & Inching pedal',
      gears: '18 Forward / 6 Reverse',
      hydraulics: '115 L/min with 4 Deluxe Rear SCVs',
      pto: '540 / 1000 RPM Independent PTO with Wet Multi-Plate Clutch',
      threePointLinkage: 'Category III with Quick-Coupling Hooks & Stabilizers',
      liftCapacity: '6,800 kg at ball ends',
      weightKg: 7450,
      dimensions: '5,350mm (L) x 2,450mm (W) x 3,150mm (H)',
      warranty: '2 Years or 2,500 Operating Hours Nationwide Warranty'
    }
  },
  {
    id: 'ry-terra-125',
    name: 'RY-Terra 125 Utility Master 4WD Tractor',
    model: 'RY-125-UT',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 595000,
    hpRating: 125,
    stockStatus: 'In Stock - Pandamatenga',
    location: 'Pandamatenga Agricultural Depot',
    images: [
      'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'The Ultimate All-Rounder for Arable, Livestock & Haulage',
    shortDescription: '125HP 4-Cylinder Turbo with Synchronized Mechanical Shuttle and heavy-duty 4WD. Outstanding fuel economy for 4-furrow discing and boom spraying.',
    overview: 'The RY-Terra 125 is Botswana’s top-selling tractor category, providing the ideal balance of horsepower, mechanical simplicity, and low fuel consumption. Simple mechanical fuel injection ensures zero sensitivity to local diesel variances, making field repairs effortless.',
    keyFeatures: [
      '4.4L Common Mechanical Turbocharged 4-Cylinder Diesel (125 HP)',
      '16F x 8R Synchro-Mesh Transmission with Creeper Speed Gearbox',
      'Heavy Cat II 3-Point Linkage with 4,500 kg Hydraulic Lift Capacity',
      'Factory Fitted Heavy Duty Front Bull Bar & 400kg Counterweight Set',
      'Spacious Suspended Air-Conditioned Operators Cabin with 360° Vision'
    ],
    idealFor: 'Medium-to-large arable farming, fodder baling in Ghanzi, and heavy farm haulage',
    suitableCrops: ['Maize', 'Sunflower', 'Rhodes Grass', 'Beans', 'Vegetables'],
    specs: {
      engine: '4.4L 4-Cylinder Turbocharged Mechanical Diesel',
      cylinders: 4,
      displacement: '4,400 cc',
      fuelTankCapacity: '220 Litres',
      transmission: 'Synchromesh 16F + 8R with mechanical shuttle lever',
      gears: '16 Forward / 8 Reverse',
      hydraulics: '75 L/min with 3 Double-Acting Auxiliary Remote Valves',
      pto: '540 / 750 (540E) / 1000 RPM Independent',
      threePointLinkage: 'Category II with Telescopic Ball Ends',
      liftCapacity: '4,500 kg',
      weightKg: 5120,
      dimensions: '4,650mm (L) x 2,150mm (W) x 2,850mm (H)',
      warranty: '2 Years or 2,000 Operating Hours Full Coverage'
    }
  },
  {
    id: 'ry-agro-85',
    name: 'RY-Agro 85 Farm Boss 4WD Tractor',
    model: 'RY-85-FB',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 385000,
    hpRating: 85,
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'Reliable, Economical & CEDA Agricultural Finance Approved',
    shortDescription: '85HP Rugged Mechanical 4WD with ROPS Canopy or Enclosed Cabin. High-clearance ground clearance for row crops and cattle posts.',
    overview: 'The RY-Agro 85 is designed for emergent farmers, cattle ranchers in Central and Kweneng districts, and contractors needing a durable, straightforward tractor with zero electronic fuss. Easily runs 3-furrow disc ploughs, 1000L sprayers, and PTO feed grinders.',
    keyFeatures: [
      '85 HP naturally aspirated / light turbo 4-Cyl Direct Injection Diesel',
      '12F x 4R Constant Mesh Gearbox with easy shifting',
      'Heavy Duty Epicyclic Reduction Rear Axles',
      'Dual-Clutch for non-stop PTO operation during baling/slashing',
      'Sun Canopy with Heavy-Duty Roll-Over Protection Structure (ROPS)'
    ],
    idealFor: 'Small-to-medium arable farmers, cattle post feed management, and school/council tenders',
    suitableCrops: ['Sorghum', 'Watermelons', 'Cowpeas', 'Maize', 'Garden Vegetables'],
    specs: {
      engine: 'Direct Injection 4.1L 4-Cylinder Diesel Engine',
      cylinders: 4,
      displacement: '4,100 cc',
      fuelTankCapacity: '135 Litres',
      transmission: '12 Forward + 4 Reverse Constant Mesh',
      gears: '12 Forward / 4 Reverse',
      hydraulics: '52 L/min External Gear Pump with 2 Remote Valves',
      pto: '540 RPM Dual Speed Mechanical PTO',
      threePointLinkage: 'Category II with Position & Draft Control',
      liftCapacity: '2,900 kg',
      weightKg: 3800,
      dimensions: '4,100mm (L) x 1,980mm (W) x 2,650mm (H)',
      warranty: '2 Years or 1,500 Operating Hours'
    }
  },
  {
    id: 'ry-titan-220',
    name: 'RY-Titan 220 Flagship Agro Heavy 4WD',
    model: 'RY-220-TITAN',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 1250000,
    hpRating: 220,
    stockStatus: 'In Stock - Pandamatenga',
    location: 'Pandamatenga Agricultural Depot',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: 'High-Acres Heavy Commercial Dominance with Precision GPS Ready',
    shortDescription: '220 HP 7.2L Heavy Commercial Tractor with Auto-Steer ready architecture, dual rear wheel axles, and 8,500kg 3-point lift.',
    overview: 'Our flagship commercial high-horsepower tractor built for large agribusinesses in northern Botswana. Handles 40-disc heavy offset harrows, 7-shank subsoilers, and high-speed pneumatic planters across thousands of hectares.',
    keyFeatures: [
      '7.2L Turbocharged Aftercooled Diesel with 220 HP and 950 Nm Torque',
      'Electronic Powershift 24x12 with Automatic Road Speed Control',
      'Dual Radial Rear Wheels configuration ready for maximum traction in wet soil',
      'Luxury Climate-Controlled Cab with Grammer Air-Suspension Seat',
      'Integrated ISOBUS Class 2 System for smart planter monitoring'
    ],
    idealFor: 'Large-scale commercial grain farming in Pandamatenga and high-output contracting',
    suitableCrops: ['Commercial Sorghum', 'Maize', 'Sunflower', 'Wheat'],
    specs: {
      engine: '7.2L 6-Cylinder Heavy Electronic/Mechanical Diesel',
      cylinders: 6,
      displacement: '7,200 cc',
      fuelTankCapacity: '480 Litres',
      transmission: 'Electronic PowerShift 24x12 with Creeper',
      gears: '24 Forward / 12 Reverse',
      hydraulics: '150 L/min Variable Displacement with 5 E-SCVs',
      pto: '540 / 1000 RPM Heavy Spline',
      threePointLinkage: 'Category III / IV with Electronic Draft Control (EDC)',
      liftCapacity: '8,500 kg',
      weightKg: 9200,
      warranty: '2 Years or 3,000 Operating Hours with On-Farm Tech Support'
    }
  },
  {
    id: 'disc-plough-5f',
    name: 'RY-Max 5-Furrow Reversible Disc Plough',
    model: 'RY-DP-528',
    category: 'tillage',
    categoryLabel: 'Tillage & Implements',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 115000,
    hpRequired: '110 - 150 HP',
    workingWidth: '1.75m',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'Heavy-Duty Virgin Land Inversion with Boron Steel Discs',
    shortDescription: '5-Furrow Hydraulic Reversible Disc Plough with 28" heat-treated notched Boron discs. Unmatched penetration in root-filled hardveld soils.',
    overview: 'Engineered specifically for Botswana arable lands where hard dry ground and thornbush roots challenge standard implements. The hydraulic turnover cylinder enables fast end-of-row reversal without leaving unsightly dead furrows.',
    keyFeatures: [
      '28 Inch (710mm) High Carbon Boron Steel Discs (6mm thickness)',
      'Dual Hydraulic Reversing Cylinders with Safety Lock Valve',
      'Heavy 150mm x 150mm Seamless Tubular Steel Mainframe',
      'Tapered Roller Bearings with Double Lip Heavy Dust Seals',
      'Integrated Depth Gauge Wheel with Quick Crank Adjustment'
    ],
    idealFor: 'Arable crop farmers preparing hard soil in Barolong, Southern & Kweneng districts',
    specs: {
      discsOrShanks: '5 Discs (28" / 710mm Diameter)',
      workingWidth: '1.75 meters',
      liftCapacity: 'Requires Cat II / III 3-Point Linkage',
      weightKg: 1350,
      dimensions: '3,800mm (L) x 1,800mm (W) x 1,450mm (H)',
      warranty: '1 Year Structural & Frame Warranty'
    }
  },
  {
    id: 'disc-harrow-32',
    name: 'RY-Heavy Offset Disc Harrow 32-Disc (3.6m)',
    model: 'RY-DH-32X',
    category: 'tillage',
    categoryLabel: 'Tillage & Implements',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 168000,
    hpRequired: '120 - 180 HP',
    workingWidth: '3.6m',
    stockStatus: 'In Stock - Pandamatenga',
    location: 'Pandamatenga Agricultural Depot',
    images: [
      'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'Deep Stubble Incorporation & Clod Pulverization',
    shortDescription: 'Trailed Heavy Offset Disc Harrow with 32 scalloped discs, hydraulic transport wheels, and oil-bath bearing hangers for non-stop acreage.',
    overview: 'The primary seedbed preparation tool for commercial growers. High weight-per-blade ratio delivers superior penetration into dry sorghum stalks and heavy black soils without bouncing.',
    keyFeatures: [
      '32 x 26" (660mm) Heavy-Duty Notched High-Wear Boron Discs',
      'Hydraulically Raised 400/60-15.5 Wide Flotation Transport Wheels',
      'Heavy Cast-Iron Bearing Housings with Oil Bath Submersion',
      'Adjustable Gang Angles (15° to 24°) for versatile soil finish',
      'Hydraulic Drawbar Levelling Cylinder operated from tractor seat'
    ],
    idealFor: 'Commercial grain farmers and contractors pulverizing heavy clods',
    specs: {
      discsOrShanks: '32 Discs (16 Front Notched / 16 Rear Plain)',
      workingWidth: '3.60 meters',
      weightKg: 3450,
      dimensions: '5,200mm (L) x 3,750mm (W) x 1,350mm (H)',
      warranty: '1 Year Full Equipment Warranty'
    }
  },
  {
    id: 'ripper-subsoiler-5s',
    name: 'RY-BreakEarth 5-Shank Heavy Subsoiler / Ripper',
    model: 'RY-RIP-5S',
    category: 'tillage',
    categoryLabel: 'Tillage & Implements',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 88000,
    hpRequired: '120 - 170 HP',
    workingWidth: '2.5m',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: 'Shatters Hardpan to Maximize Rainwater Infiltration',
    shortDescription: 'Deep 650mm penetration subsoiler with reversible tungsten carbide shin guards and hydraulic auto-reset shear protection.',
    overview: 'In Botswana’s semi-arid climate, breaking the plow sole and compaction layer is critical to saving every drop of rainfall. This implement increases root depth and drought resilience across dryland crops.',
    keyFeatures: [
      '5 Heavy Curved ShOption Shanks reaching up to 650mm depth',
      'Reversible Hardox 500 Wear Points with Tungsten Wings',
      'Heavy Crumbler / Spiked Roller attachment included for soil levelling',
      'Heavy Shear Bolt Overload Protection on each shank'
    ],
    idealFor: 'Moisture conservation farming in Central, Southern & Chobe regions',
    specs: {
      discsOrShanks: '5 Heavy Duty Shanks (500mm spacing)',
      workingWidth: '2.5 meters',
      weightKg: 1180,
      warranty: '1 Year Manufacturer Warranty'
    }
  },
  {
    id: 'planter-4row-pneu',
    name: 'RY-Precision 4-Row Pneumatic Vacuum Planter',
    model: 'RY-VAC-4R',
    category: 'planting',
    categoryLabel: 'Planting & Seeding',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 198000,
    hpRequired: '75 - 110 HP',
    workingWidth: '2.8m - 3.6m',
    capacity: '4 x 45L Seed + 2 x 280L Fertilizer',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'Flawless Seed Spacing for Maize, Sorghum & Sunflower',
    shortDescription: 'High-precision vacuum seed meter with stainless steel fertilizer hoppers, double disc openers, and V-press soil firming wheels.',
    overview: 'Achieve 99.5% singulation without skips or doubles. Suitable for both tilled and minimum-till fields. Includes easily interchangeable seed discs for sorghum, maize, sunflower, soya, and dry beans.',
    keyFeatures: [
      'PTO-Driven Vacuum Blower Turbine with Digital Pressure Gauge',
      'Quick Row-Spacing Adjustment (45cm to 90cm)',
      'Stainless Steel Granular Fertilizer Hoppers with Metering Auger',
      'Heavy Double Disc Furrow Openers with Depth Control Gauge Wheels',
      'Electronic In-Cab Acre & Seed Drop Monitor Kit'
    ],
    idealFor: 'Row-crop growers seeking higher germination rates and uniform crop stand',
    suitableCrops: ['Sorghum', 'Maize', 'Sunflower', 'Cowpeas', 'Groundnuts'],
    specs: {
      seedCapacity: '4 x 45 Litre UV-Stabilized Seed Hoppers',
      workingWidth: '4 Rows (configurable 45cm to 90cm row width)',
      weightKg: 1220,
      warranty: '1 Year Precision Guarantee'
    }
  },
  {
    id: 'boom-sprayer-1000',
    name: 'RY-Aero 1000L Trailed Hydraulic Boom Sprayer (15m)',
    model: 'RY-SP-1000T',
    category: 'sprayers',
    categoryLabel: 'Crop Care & Sprayers',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 145000,
    hpRequired: '60 - 90 HP',
    capacity: '1,000 Litres + 120L Clean Water Tank',
    stockStatus: 'In Stock - Francistown',
    location: 'Francistown Depot, Dumela Industrial',
    images: [
      'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'High-Speed Weed & Pest Control with Constant Pressure Regulation',
    shortDescription: '1000-Litre Trailed Sprayer with 15-meter self-levelling hydraulic boom, Italian diaphragm pump, and Arag 5-section in-cab control.',
    overview: 'Protect your crops against fall armyworm, weeds, and fungal threats with precision droplet sizing. The self-levelling boom glides over uneven terrain without scalping ground.',
    keyFeatures: [
      '1,000 Litre Polyethylene Chemical-Proof Tank with Agitator',
      'Italian 145 L/min Annovi Reverberi High Pressure Diaphragm Pump',
      '15 Meter Truss Boom with Hydraulic Fold and Nitrogen Shock Absorber',
      'Triple Nozzle Holders (TeeJet Extended Range & Air Induction Drif-Guard)',
      '15 Litre Chemical Induction Hopper for Safe Powder & Liquid Mixing'
    ],
    idealFor: 'Fungicide, herbicide and liquid fertilizer application over large field acreage',
    specs: {
      boomWidth: '15.0 meters working swath (Hydraulic Folding)',
      capacity: '1000 Litres Main Tank',
      pto: '540 RPM Drive Shaft',
      weightKg: 890,
      warranty: '1 Year Warranty on Pump & Chassis'
    }
  },
  {
    id: 'combine-ry-310',
    name: 'RY-Harvest 310 Commercial Combine Harvester',
    model: 'RY-CH-310',
    category: 'harvesting',
    categoryLabel: 'Harvesting & Silage',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 1850000,
    hpRating: 210,
    capacity: '6,000 Litres Grain Tank',
    stockStatus: 'Arriving Soon',
    location: 'Pandamatenga Agricultural Depot',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    tagline: 'Zero-Grain Loss Multi-Crop Harvester for Sorghum & Grain',
    shortDescription: '210HP Rotary Grain Combine with 4.5m Flex Grain Platform, Sunflower conversion kit, high-capacity grain tank and chopper.',
    overview: 'The definitive solution for seasonal grain harvest in northern Botswana. Engineered to handle tough sorghum stalks and damp morning straw with clean separation and minimal crackage.',
    keyFeatures: [
      '210 HP Heavy 6-Cylinder Turbo Engine with High Ambient Heat Cooling',
      '4.5 Meter High-Speed Grain Cutting Table with Stainless Floor',
      'Includes Sorghum / Sunflower Pan Harvesting Shield Kit',
      '6,000 Litre Grain Tank with 4.5m High-Clearance Unloading Auger (fills high tipper trailers)',
      'Integrated Straw Chopper / Spreader for even field residue distribution'
    ],
    idealFor: 'Commercial grain farmers and contract harvesting crews in Pandamatenga',
    suitableCrops: ['Sorghum', 'Maize', 'Sunflower', 'Soybeans', 'Millet'],
    specs: {
      engine: '210 HP 6-Cylinder Turbo Intercooled',
      capacity: '6,000 Litres Grain Hopper',
      workingWidth: '4.50m Cutting Width',
      weightKg: 8800,
      warranty: '2 Years Manufacturer Warranty with Dedicated Harvest Field Mechanic'
    }
  },
  {
    id: 'round-baler-120',
    name: 'RY-Baler Master 120 Round Hay & Straw Baler',
    model: 'RY-RB-120',
    category: 'harvesting',
    categoryLabel: 'Harvesting & Silage',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 235000,
    hpRequired: '60 - 90 HP',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: 'High-Density Round Bales for Winter Livestock Drought Reserves',
    shortDescription: '1.2m x 1.2m Fixed Roller Chamber Baler with wide pickup, automatic twine & net wrap, and in-cab bale counter.',
    overview: 'Essential for Botswana cattle farmers and feedlotters. Turns Rhodes grass, lablab, and stover into dense, weather-resistant bales that stay fresh through the dry winter season.',
    keyFeatures: [
      '1.9 Meter Wide Heavy-Duty Pickup Reel with Gauge Wheels',
      '18 Chromed Steel Rollers with High Compaction Ribs',
      'Automatic Net Wrap & Double Twine Binding System',
      'Hydraulic Tailgate with Bale Ejector Ramp',
      'Electronic In-Cab Control Monitor with Audio Beeper When Full'
    ],
    idealFor: 'Ghanzi beef ranchers, Sandveld cattle posts, and commercial hay contractors',
    specs: {
      discsOrShanks: '1.2m Diameter x 1.2m Width Bales (220-350kg depending on moisture)',
      workingWidth: '1.9m Pickup Swath',
      weightKg: 2150,
      warranty: '1 Year Comprehensive Warranty'
    }
  },
  {
    id: 'farm-trailer-8t',
    name: 'RY-Haul 8-Tonne Hydraulic 3-Way Tipper Farm Trailer',
    model: 'RY-TR-8T',
    category: 'trailers',
    categoryLabel: 'Trailers & Handling',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 110000,
    hpRequired: '75+ HP',
    capacity: '8 Tonne Payload (9.5 m³)',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: 'Heavy-Duty Tandem Axle Hydraulic Tipping with Removable Drop Sides',
    shortDescription: '8-Tonne Multi-Way Tipping Trailer with heavy chassis, parabolic suspension, air/hydraulic brakes, and dual rear grain chute.',
    overview: 'Built for grain transport to BAMB (Botswana Agricultural Marketing Board) depots, cattle feed haulage, and farm fertilizer delivery over rough corrugated dirt roads.',
    keyFeatures: [
      'Multi-Stage Heavy Chrome Hydraulic Tipping Ram',
      'Removable 600mm + 400mm Extension Drop Sides',
      'Tandem Heavy Rocker Bogie Axles with 400/60-15.5 Flotation Tyres',
      'Rear Grain Discharge Hatch with Spout for Auger / Bag Filling',
      'LED Road Transport Lights with Heavy Metal Protective Grilles'
    ],
    idealFor: 'Farm harvest logistics, grain haulage to BAMB silos, and gravel/feed transport',
    specs: {
      capacity: '8,000 kg Payload (9.5m³ volumetric)',
      dimensions: '4,500mm (L) x 2,200mm (W) x 1,800mm (H)',
      weightKg: 2200,
      warranty: '1 Year Structural Chassis Warranty'
    }
  },
  {
    id: 'pto-hammer-mill',
    name: 'RY-FeedMaster 3.5T PTO Hammer Mill & Silage Shredder',
    model: 'RY-HM-350',
    category: 'feed',
    categoryLabel: 'Feed & Livestock',
    condition: 'Brand New',
    year: 2026,
    priceBWP: 52000,
    hpRequired: '45 - 80 HP',
    capacity: '3.5 Tonnes per hour',
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: 'On-Farm Cattle Ration Processing & Dry Maize Milling',
    shortDescription: 'PTO-Driven High-Output Hammer Mill with 36 hardened reversible flails, cyclone bagger, and interchangeable screens (2mm to 16mm).',
    overview: 'Eliminate high feed dealer markups by milling your own cattle fattening rations, dairy meal, and pig feed directly on the farm using whole maize, sorghum, and dry fodder.',
    keyFeatures: [
      '36 Hardened Heat-Treated Reversible Steel Hammers',
      'Dual Feed Chutes: Hopper for grains + Long trough for stover and lucerne',
      'Cyclone Discharge with Dual Bagging Chutes',
      'Supplied with 4 Heavy Duty Sieve Screens (3mm, 6mm, 10mm, 14mm)'
    ],
    idealFor: 'Cattle post feedlotting, dairy farmers, and piggery feed production',
    specs: {
      capacity: 'Up to 3,500 kg/hour (Grain) / 1,500 kg/hour (Fodder)',
      weightKg: 460,
      pto: '540 RPM Standard 6-Spline PTO Shaft included',
      warranty: '1 Year Warranty'
    }
  },
  {
    id: 'cpo-ry-pro-165',
    name: 'RY-Pro 165 Certified Pre-Owned 4WD Tractor',
    model: 'RY-165-CPO',
    category: 'tractors',
    categoryLabel: 'Tractors',
    condition: 'Certified Pre-Owned',
    year: 2024,
    priceBWP: 540000,
    hpRating: 165,
    stockStatus: 'In Stock - Gaborone',
    location: 'Plot 20562, Gaborone West Showroom',
    images: [
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    tagline: '120-Point Inspected & Serviced with 6-Month Dealer Warranty',
    shortDescription: '2024 Model with only 1,150 operating hours. Fully inspected by RY AGRI certified master mechanics with fresh fluids, new filters and brand new front tyres.',
    overview: 'A premium, thoroughly certified pre-owned tractor offering massive commercial power at a fraction of the cost of new equipment. Backed by our Gaborone workshop.',
    keyFeatures: [
      'Verified 1,150 Engine Operating Hours with Full Service History',
      '165 HP Turbocharged 6-Cylinder Diesel with mechanical injection',
      'New Front Tyres (14.9-28) and 85% Rear Tyres (18.4-38)',
      'A/C Cabin fully serviced with newly charged compressor',
      'Certified CEDA & Bank Pre-Inspection Valuation Certificate included'
    ],
    idealFor: 'Farmers looking for maximum horsepower per Pula invested',
    specs: {
      engine: '6.0L 6-Cylinder Turbo Diesel',
      cylinders: 6,
      fuelTankCapacity: '300 Litres',
      transmission: '16F x 16R Synchro Shuttle',
      hydraulics: '85 L/min with 3 Spools',
      pto: '540 / 1000 RPM Independent',
      liftCapacity: '5,500 kg',
      weightKg: 6400,
      warranty: '6 Months or 500 Operating Hours RY AGRI Dealer Warranty'
    }
  }
];

export const BOTSWANA_BRANCHES = [
  {
    name: 'Gaborone Head Office & Central Showroom',
    address: 'Plot 20562, Broadhurst / Gaborone West Industrial, Gaborone',
    phone: '+267 395 1200',
    mobile: '+267 72 345 678',
    whatsapp: '+267 72 345 678',
    email: 'sales@ryagri-botswana.co.bw',
    hours: 'Mon - Fri: 07:30 - 17:00 | Sat: 08:00 - 13:00',
    facilities: 'Full Showroom, 8-Bay Heavy Workshop, Central Spare Parts Warehouse, Training Yard',
    isHQ: true
  },
  {
    name: 'Pandamatenga Agricultural Depot',
    address: 'Plot 14, Commercial Farms Road, Pandamatenga, Chobe District',
    phone: '+267 623 2040',
    mobile: '+267 71 889 900',
    whatsapp: '+267 71 889 900',
    email: 'panda@ryagri-botswana.co.bw',
    hours: 'Mon - Sat: 07:00 - 18:00 (Harvest Season 24/7 Hotline)',
    facilities: 'Grain Harvester Depot, Heavy Tillage Centre, Mobile Field Service Fleet, Rapid Spares Dispatch',
    isHQ: false
  },
  {
    name: 'Francistown Northern Branch',
    address: 'Plot 4810, Dumela Industrial Area, Francistown',
    phone: '+267 241 5560',
    mobile: '+267 74 123 456',
    whatsapp: '+267 74 123 456',
    email: 'francistown@ryagri-botswana.co.bw',
    hours: 'Mon - Fri: 08:00 - 17:00 | Sat: 08:00 - 12:30',
    facilities: 'Implement Yard, Tractor Sales, Oil & Filter Depot, Mobile Field Unit',
    isHQ: false
  },
  {
    name: 'Ghanzi Cattle & Fodder Service Point',
    address: 'Commercial Hub, Ghanzi Township (Covering Sandveld & Charleshill)',
    phone: '+267 659 6300',
    mobile: '+267 75 998 877',
    whatsapp: '+267 75 998 877',
    email: 'ghanzi@ryagri-botswana.co.bw',
    hours: 'Mon - Fri: 08:00 - 17:00',
    facilities: 'Hay Balers, Fodder Processing, Livestock Trailers, Field Diagnostic Service',
    isHQ: false
  }
];

export const BOTSWANA_DISTRICTS = [
  'South-East (Gaborone, Ramotswa)',
  'Southern (Barolong Farms, Lobatse, Kanye)',
  'Chobe (Pandamatenga Commercial Hub, Kasane)',
  'Central (Mahalapye, Palapye, Serowe, Bobonong, Tuli Block)',
  'Kweneng (Molepolole, Letlhakeng)',
  'Kgatleng (Mochudi, Artesia)',
  'Ghanzi & Sandveld Ranches',
  'Ngamiland (Maun, Gumare, Sehithwa)',
  'North-East & Francistown',
  'Kgalagadi (Tsabong, Kang)'
];

export const FARMER_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Tebogo Molefe',
    location: 'Pandamatenga Commercial Farms',
    farmingType: 'Commercial Sorghum & Sunflower (1,400 Hectares)',
    equipmentPurchased: '2x RY-Pro 185 Heavy Master Tractors & 32-Disc Offset Harrow',
    rating: 5,
    date: 'February 2026',
    text: 'Operating in the heavy black clay of Pandamatenga destroys ordinary machinery. The RY-Pro 185 has immense torque, and the fuel consumption during heavy discing was lower than expected. Most importantly, RY AGRI’s depot in Panda responded within 45 minutes when we needed a hydraulic filter during planting.',
    verified: true
  },
  {
    id: 'rev-2',
    author: 'Kagiso & Mpho Sebina',
    location: 'Barolong Farms, Southern District',
    farmingType: 'Arable Maize & Dryland Beans (350 Hectares)',
    equipmentPurchased: 'RY-Terra 125 4WD & 4-Row Precision Pneumatic Planter',
    rating: 5,
    date: 'January 2026',
    text: 'We financed our package through CEDA. The RY AGRI team prepared all technical pro-forma invoices, equipment specifications, and inspection reports without delay. The 4-row planter achieved perfect seed depth, giving us our most even germination stand in five years.',
    verified: true
  },
  {
    id: 'rev-3',
    author: 'Johan Van Der Merwe',
    location: 'Ghanzi Rangelands',
    farmingType: 'Beef Cattle Ranching & Fodder Production',
    equipmentPurchased: 'RY-Agro 85 4WD, Round Baler 120 & 8-Tonne Trailer',
    rating: 5,
    date: 'November 2025',
    text: 'The RY Round Baler has been running nonstop through our Rhodes grass harvest. Dense, tight bales that withstand the rain. RY AGRI’s mobile mechanics came straight to our ranch gate for the 50-hour initial service.',
    verified: true
  }
];

export const FAQS = [
  {
    question: 'Does RY AGRI Botswana assist with CEDA and NDB agricultural financing?',
    answer: 'Yes! Over 60% of our clients acquire tractors and implements through CEDA (Citizen Entrepreneurial Development Agency) and NDB (National Development Bank). We provide accredited, official pro-forma invoices, certified machinery specification sheets, and manufacturer warranty certificates required by loan appraisal officers.'
  },
  {
    question: 'How does nationwide warranty and field servicing work on remote farms?',
    answer: 'We do not expect you to haul a 7-tonne tractor back to Gaborone for routine maintenance. RY AGRI operates fully equipped Mobile Field Service Units staffed by certified technicians with diagnostic computers, genuine lubricants, and replacement parts who travel directly to your farm or cattle post in Pandamatenga, Barolong, Ghanzi, Tuli Block, and across Botswana.'
  },
  {
    question: 'Are genuine spare parts readily available in Botswana?',
    answer: 'We maintain over P8.5 Million worth of fast-moving genuine spare parts at our Gaborone central warehouse and Pandamatenga depot—including filters, alternator belts, hydraulic hoses, clutch kits, disc plough blades, bearings, and seed planter meters. 98% of wear parts are available for immediate same-day collection or next-day bus/courier delivery to any town in Botswana.'
  },
  {
    question: 'Can you deliver equipment directly to my lands or cattle post?',
    answer: 'Yes. We deliver machinery on heavy lowbed trailers directly to your farm gates anywhere in Botswana. Upon delivery, our field technician conducts a full day of operator handover, machine calibration, 3-point linkage leveling, and safety training for your tractor driver.'
  },
  {
    question: 'What are the payment options and currency?',
    answer: 'All prices are quoted in Botswana Pula (BWP). We accept direct bank transfer (EFT), official CEDA / NDB payment vouchers, approved commercial bank asset finance, and structured split-deposits for pre-ordered implements.'
  }
];
