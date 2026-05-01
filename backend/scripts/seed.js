const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');
const Property = require('../src/models/Property');

dotenv.config({ path: './.env' });

const properties = [
  {
    title: "The Royal Penthouse",
    description: "Experience unparalleled luxury in this 5-bedroom penthouse overlooking the Marine Drive. Featuring private elevator access, a wrap-around terrace, and a climate-controlled wine cellar.",
    price: 450000000,
    propertyType: "Apartment",
    bhk: 5,
    totalArea: 6500,
    furnishing: "Fully-Furnished",
    address: "Marine Drive, Mumbai, Maharashtra 400020",
    locality: "Marine Drive",
    city: "Mumbai",
    location: {
      type: "Point",
      coordinates: [72.8231, 18.9431] // [lng, lat]
    },
    amenities: ["Private Pool", "Gym", "Home Theater", "Servant Quarters", "Sea View"],
    images: [
      { url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80", fileId: "p1_1" },
      { url: "https://images.unsplash.com/photo-1600585154340-be6199f7a096?auto=format&fit=crop&w=1000&q=80", fileId: "p1_2" }
    ],
    isVerified: true,
    isFeatured: true,
    status: "approved"
  },
  {
    title: "Zen Garden Villa",
    description: "A serene 4-BHK villa in the heart of Lonavala. Designed with Japanese aesthetics, this property features an indoor waterfall and a 2000 sqft private garden.",
    price: 85000000,
    propertyType: "Villa",
    bhk: 4,
    totalArea: 4200,
    furnishing: "Semi-Furnished",
    address: "Tungarli, Lonavala, Maharashtra 410401",
    locality: "Tungarli",
    city: "Mumbai",
    location: {
      type: "Point",
      coordinates: [73.4141, 18.7557]
    },
    amenities: ["Private Garden", "Waterfall", "Meditation Room", "Solar Power"],
    images: [
      { url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80", fileId: "p2_1" }
    ],
    isVerified: true,
    isFeatured: true,
    status: "approved"
  }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB for seeding...');

    // Get or create an agent to associate properties with
    let agent = await User.findOne({ role: 'Agent' });
    if (!agent) {
      console.log('No agent found. Creating a dummy agent...');
      agent = await User.create({
        name: "Premium Agent",
        email: "agent@urbanspace.com",
        phone: "9876543210",
        password: "Password123!",
        role: "Agent",
        isEmailVerified: true,
        agentProfile: {
          reraNumber: "MH/RERA/123456",
          agencyName: "Urban Space Luxury",
          experience: 10,
          operatingCities: ["Mumbai"],
          isVerified: true
        }
      });
      console.log('Dummy agent created.');
    }

    await Property.deleteMany({});
    console.log('Old properties cleared.');

    const formattedProperties = properties.map(p => ({
      ...p,
      agentId: agent._id
    }));

    await Property.insertMany(formattedProperties);
    console.log('Database Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
