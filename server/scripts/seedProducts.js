import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const SAMPLE_PRODUCTS = [
  // Books & Study Materials
  {
    name: "Engineering Mathematics Vol. 1 & 2 Bundle",
    description:
      "Comprehensive semester reference covering linear algebra, calculus, differential equations, and solved university exam papers.",
    price: 549,
    originalPrice: 699,
    category: "Books",
    stock: 22,
    rating: 4.7,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Edition", value: "2026 Revised University Edition" },
      { label: "Binding", value: "Paperback (Set of 2)" },
      { label: "Pages", value: "840 Pages" }
    ]
  },
  {
    name: "Data Structures & Algorithms Interview Guide",
    description:
      "Step-by-step coding handbook with diagrams, complexity tables, and 250+ campus placement practice problems.",
    price: 429,
    originalPrice: 0,
    category: "Books",
    stock: 18,
    rating: 4.8,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Language", value: "C++ / Java / Python Pseudocode" },
      { label: "Format", value: "Paperback" },
      { label: "Level", value: "Beginner to Placement Ready" }
    ]
  },
  {
    name: "A4 Ruled Semester Notes Pack (6 Notebooks)",
    description:
      "Thick 70 GSM bright-white ruled pages with durable soft covers designed for all-semester lecture notes.",
    price: 349,
    originalPrice: 420,
    category: "Books",
    stock: 35,
    rating: 4.5,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Paper Quality", value: "70 GSM Acid-Free" },
      { label: "Pages per Book", value: "180 Pages" },
      { label: "Pack Size", value: "6 Notebooks" }
    ]
  },

  // Stationery
  {
    name: "Fine-Tip Gel Pen & Highlighter Study Kit",
    description:
      "Smooth-flow 0.5mm black & blue gel pens paired with 5 pastel highlighters for neat exam revision.",
    price: 189,
    originalPrice: 240,
    category: "Stationery",
    stock: 45,
    rating: 4.6,
    isFeatured: true,
    imageUrl: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Tip Size", value: "0.5 mm Fine Point" },
      { label: "Contents", value: "10 Pens + 5 Pastel Highlighters" },
      { label: "Ink Type", value: "Quick-Dry Smudge-Free" }
    ]
  },
  {
    name: "Sticky Notes & Index Tabs Organizer Set",
    description:
      "Color-coded page flags and strong-adhesive sticky notes for textbook bookmarking and project planning.",
    price: 149,
    originalPrice: 0,
    category: "Stationery",
    stock: 40,
    rating: 4.4,
    imageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Sheets", value: "400 Sticky Notes + 200 Index Tabs" },
      { label: "Colors", value: "Assorted Pastel" }
    ]
  },
  {
    name: "Mesh Desk Pen & Stationery Organizer",
    description:
      "Compact 4-compartment metal mesh caddy to keep pens, scissors, sticky notes, and USB drives tidy on hostel desks.",
    price: 279,
    originalPrice: 349,
    category: "Stationery",
    stock: 20,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Material", value: "Powder-Coated Steel Mesh" },
      { label: "Compartments", value: "4 Slots + Pull Drawer" }
    ]
  },

  // Electronics & Gadgets
  {
    name: "Wireless Noise-Isolating Study Headphones",
    description:
      "Over-ear Bluetooth 5.3 headphones with 40-hour battery life and clear mic for online lectures and library focus.",
    price: 1699,
    originalPrice: 2299,
    category: "Electronics",
    stock: 14,
    rating: 4.7,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Bluetooth", value: "v5.3 (10m Range)" },
      { label: "Battery Life", value: "Up to 40 Hours" },
      { label: "Charging", value: "USB-C Fast Charge" }
    ]
  },
  {
    name: "20,000mAh Fast-Charge Campus Power Bank",
    description:
      "22.5W dual-output portable charger with digital battery indicator to keep your phone and earbuds powered all day.",
    price: 1399,
    originalPrice: 1799,
    category: "Electronics",
    stock: 16,
    rating: 4.6,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "20,000 mAh Li-Polymer" },
      { label: "Output", value: "22.5W USB-C PD + Dual USB-A" },
      { label: "Safety", value: "Multi-Layer Surge Protection" }
    ]
  },
  {
    name: "LED Rechargeable Study Desk Lamp",
    description:
      "Eye-care flicker-free desk lamp with 3 color modes, touch dimming, and flexible gooseneck for late-night study.",
    price: 649,
    originalPrice: 799,
    category: "Electronics",
    stock: 25,
    rating: 4.6,
    isFeatured: true,
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Lighting Modes", value: "Warm / Natural / Cool White" },
      { label: "Power", value: "USB Rechargeable (1800mAh)" },
      { label: "Control", value: "Touch Dimmer" }
    ]
  },
  {
    name: "64GB USB 3.2 Metal Flash Drive",
    description:
      "Keychain-ready high-speed pendrive for project submissions, lab reports, and campus printouts.",
    price: 449,
    originalPrice: 0,
    category: "Electronics",
    stock: 30,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "64 GB" },
      { label: "Interface", value: "USB 3.2 Gen 1" },
      { label: "Body", value: "Brushed Metal" }
    ]
  },

  // Laptop Accessories
  {
    name: "Foldable Aluminum Ergonomic Laptop Stand",
    description:
      "6-angle adjustable ventilated laptop riser that improves posture and cooling during long coding and study sessions.",
    price: 749,
    originalPrice: 999,
    category: "Laptop Accessories",
    stock: 19,
    rating: 4.8,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Material", value: "Anodized Aluminum Alloy" },
      { label: "Compatibility", value: "11 to 16 inch Laptops" },
      { label: "Weight", value: "260g Foldable with Pouch" }
    ]
  },
  {
    name: "Silent Wireless Optical Mouse",
    description:
      "Ergonomic 2.4GHz wireless mouse with whisper-quiet clicks for quiet library and lecture-hall use.",
    price: 499,
    originalPrice: 649,
    category: "Laptop Accessories",
    stock: 28,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "DPI", value: "800 / 1200 / 1600 Adjustable" },
      { label: "Connectivity", value: "2.4GHz USB Nano Receiver" },
      { label: "Clicks", value: "Silent Micro-Switch" }
    ]
  },
  {
    name: "6-in-1 USB-C Multiport Hub Adapter",
    description:
      "Adds 4K HDMI, 3× USB 3.0 ports, SD card reader, and PD charging to modern thin-and-light student laptops.",
    price: 1149,
    originalPrice: 1499,
    category: "Laptop Accessories",
    stock: 15,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Ports", value: "HDMI 4K, 3× USB 3.0, SD/TF, PD" },
      { label: "Casing", value: "Space-Grey Aluminum" }
    ]
  },
  {
    name: "Padded 15.6-inch Water-Resistant Laptop Sleeve",
    description:
      "Slim shock-absorbing microfiber sleeve with front pocket for charger, mouse, and notebook.",
    price: 599,
    originalPrice: 0,
    category: "Laptop Accessories",
    stock: 24,
    rating: 4.6,
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Fits", value: "Up to 15.6 inch Laptops" },
      { label: "Lining", value: "Plush Fleece Anti-Scratch" }
    ]
  },

  // Bags & Backpacks
  {
    name: "Campus Pro 28L Water-Resistant Backpack",
    description:
      "Spacious 3-compartment college backpack with padded 15.6-inch laptop sleeve, bottle pockets, and breathable straps.",
    price: 1499,
    originalPrice: 1999,
    category: "Bags & Backpacks",
    stock: 15,
    rating: 4.8,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "28 Liters" },
      { label: "Laptop Pocket", value: "Up to 15.6 inches" },
      { label: "Fabric", value: "Water-Repellent Polyester" }
    ]
  },
  {
    name: "Minimalist Canvas College Tote Bag",
    description:
      "Heavy-duty cotton canvas tote with zip closure and inner pocket for books, tablet, and daily class essentials.",
    price: 449,
    originalPrice: 0,
    category: "Bags & Backpacks",
    stock: 22,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Material", value: "12oz Heavy Cotton Canvas" },
      { label: "Closure", value: "Top Zipper + Inner Pocket" }
    ]
  },
  {
    name: "Compact Tech & Cable Organizer Pouch",
    description:
      "Double-layer travel pouch to neatly store chargers, earbuds, pendrives, and adapters inside your college bag.",
    price: 349,
    originalPrice: 449,
    category: "Bags & Backpacks",
    stock: 27,
    rating: 4.4,
    imageUrl: "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Layers", value: "2 Zippered Compartments" },
      { label: "Material", value: "Water-Resistant Nylon" }
    ]
  },

  // Hostel & Room Essentials
  {
    name: "1.5L Stainless Steel Electric Kettle",
    description:
      "Fast-boil concealed-element electric kettle with auto shut-off for hostel tea, coffee, and instant noodles.",
    price: 899,
    originalPrice: 1199,
    category: "Hostel Essentials",
    stock: 16,
    rating: 4.6,
    isFeatured: true,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "1.5 Liters" },
      { label: "Power", value: "1500W Rapid Boil" },
      { label: "Safety", value: "Auto Shut-Off & Boil-Dry Protection" }
    ]
  },
  {
    name: "4-Socket Surge Protector Extension Board (2m)",
    description:
      "Heavy-duty power strip with individual switches and surge protection for laptop, desk lamp, and phone chargers.",
    price: 499,
    originalPrice: 599,
    category: "Hostel Essentials",
    stock: 30,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Sockets", value: "4 Universal Sockets + Master Switch" },
      { label: "Cord Length", value: "2 Meters Heavy-Duty Cable" }
    ]
  },
  {
    name: "Foldable Wooden Bed Study Table",
    description:
      "Portable lap desk with tablet slot and cup holder for comfortable studying or laptop work in hostel rooms.",
    price: 699,
    originalPrice: 899,
    category: "Hostel Essentials",
    stock: 12,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Dimensions", value: "60 × 40 × 28 cm" },
      { label: "Features", value: "Tablet Groove + Cup Holder" }
    ]
  },

  // Lab & Engineering Essentials
  {
    name: "White Cotton Lab Coat (Full Sleeve)",
    description:
      "Breathable 100% cotton lab apron with 3 pockets for chemistry, biology, and engineering workshop practicals.",
    price: 449,
    originalPrice: 0,
    category: "Lab & Engineering",
    stock: 26,
    rating: 4.6,
    imageUrl: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Material", value: "100% Cotton Drill" },
      { label: "Pockets", value: "1 Chest + 2 Lower Pockets" }
    ]
  },
  {
    name: "Engineering Drawing & Drafting Instrument Kit",
    description:
      "Precision steel compass, divider, set squares, protractor, and mini drafter scale set in a hard protective case.",
    price: 579,
    originalPrice: 699,
    category: "Lab & Engineering",
    stock: 18,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Material", value: "Stainless Steel & Acrylic" },
      { label: "Case", value: "Hard Zippered Storage Box" }
    ]
  },
  {
    name: "Arduino Uno & Breadboard Starter Kit",
    description:
      "Complete electronics lab kit with Uno R3 board, 830-point breadboard, jumper wires, LEDs, and resistors.",
    price: 1249,
    originalPrice: 1499,
    category: "Lab & Engineering",
    stock: 11,
    rating: 4.8,
    isFeatured: true,
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Controller", value: "ATmega328P Uno Compatible" },
      { label: "Includes", value: "Board, Breadboard, 65 Jumpers, Sensor Pack" }
    ]
  },

  // College Accessories & Daily Use
  {
    name: "Insulated Stainless Steel Water Bottle (1L)",
    description:
      "Double-wall vacuum flask that keeps water cold for 24 hours or hot for 12 hours across long campus days.",
    price: 549,
    originalPrice: 699,
    category: "Daily Use",
    stock: 32,
    rating: 4.7,
    isBestSeller: true,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "1000 ml (1 Liter)" },
      { label: "Grade", value: "304 Food-Grade Stainless Steel" }
    ]
  },
  {
    name: "Compact Windproof Campus Umbrella",
    description:
      "Auto-open 3-fold umbrella with reinforced fiberglass ribs that fits easily into backpack side pockets.",
    price: 399,
    originalPrice: 0,
    category: "Daily Use",
    stock: 25,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1517685352821-92cf88aee5a5?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Mechanism", value: "One-Touch Auto Open" },
      { label: "Folded Length", value: "28 cm" }
    ]
  },
  {
    name: "Leak-Proof 3-Compartment Tiffin Lunch Box",
    description:
      "BPA-free microwave-safe lunch box with stainless steel inner tray and snap-lock lid for hostel & mess meals.",
    price: 479,
    originalPrice: 599,
    category: "Daily Use",
    stock: 20,
    rating: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Capacity", value: "950 ml" },
      { label: "Material", value: "304 Steel + BPA-Free Outer Shell" }
    ]
  },
  {
    name: "Blue-Light Blocking Campus Reading Glasses",
    description:
      "Lightweight TR90 frame glasses designed to reduce eye strain during extended coding and laptop study hours.",
    price: 499,
    originalPrice: 699,
    category: "Accessories",
    stock: 21,
    rating: 4.4,
    imageUrl: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Lens", value: "Anti-Glare Blue Light Filter" },
      { label: "Frame", value: "Flexible Lightweight TR90" }
    ]
  },
  {
    name: "StudentMart Campus Fleece Hoodie (Lavender Edition)",
    description:
      "Soft 320 GSM cotton-blend pullover hoodie with kangaroo pocket for breezy morning lectures and winter nights.",
    price: 899,
    originalPrice: 1199,
    category: "Clothing",
    stock: 18,
    rating: 4.7,
    isFeatured: true,
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
    specifications: [
      { label: "Fabric", value: "320 GSM Brushed Cotton Fleece" },
      { label: "Sizes", value: "S, M, L, XL" }
    ]
  }
];

async function seedProducts() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in server/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  let added = 0;
  let skipped = 0;

  for (const item of SAMPLE_PRODUCTS) {
    const exists = await Product.findOne({
      name: { $regex: `^${item.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (exists) {
      skipped += 1;
      continue;
    }

    await Product.create({ ...item, isActive: true });
    added += 1;
  }

  console.log(`Seed complete: ${added} products added, ${skipped} existing skipped.`);
  await mongoose.disconnect();
}

seedProducts().catch((err) => {
  console.error("Product seed failed:", err);
  process.exit(1);
});
