require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});
const mongoose = require("mongoose");
const Flight = require("../models/Flight");

const airlines = [
  { name: "SkyBooker Airlines", code: "SKB", logo: "✈️" },
  { name: "Emirates", code: "EK", logo: "🛩️" },
  { name: "Delta Air Lines", code: "DL", logo: "🔺" },
  { name: "United Airlines", code: "UA", logo: "🌐" },
  { name: "British Airways", code: "BA", logo: "🇬🇧" },
  { name: "Lufthansa", code: "LH", logo: "🦅" },
  { name: "Air France", code: "AF", logo: "🇫🇷" },
  { name: "Singapore Airlines", code: "SQ", logo: "🦁" },
  { name: "Qatar Airways", code: "QR", logo: "🏜️" },
  { name: "Japan Airlines", code: "JL", logo: "🇯🇵" },
];

const airports = [
  { city: "New York", airport: "John F. Kennedy International", code: "JFK" },
  { city: "London", airport: "Heathrow Airport", code: "LHR" },
  { city: "Dubai", airport: "Dubai International", code: "DXB" },
  { city: "Tokyo", airport: "Narita International", code: "NRT" },
  { city: "Singapore", airport: "Changi Airport", code: "SIN" },
  { city: "Paris", airport: "Charles de Gaulle", code: "CDG" },
  { city: "Los Angeles", airport: "LAX International", code: "LAX" },
  { city: "Mumbai", airport: "Chhatrapati Shivaji", code: "BOM" },
  { city: "Sydney", airport: "Kingsford Smith", code: "SYD" },
  { city: "Frankfurt", airport: "Frankfurt Airport", code: "FRA" },
  { city: "Hong Kong", airport: "Hong Kong International", code: "HKG" },
  { city: "San Francisco", airport: "SFO International", code: "SFO" },
  { city: "Chicago", airport: "O'Hare International", code: "ORD" },
  { city: "Toronto", airport: "Pearson International", code: "YYZ" },
  { city: "Bangkok", airport: "Suvarnabhumi", code: "BKK" },
  { city: "Delhi", airport: "Indira Gandhi International", code: "DEL" },
];

const amenities = [
  "In-flight WiFi",
  "Entertainment System",
  "USB Charging",
  "Complimentary Meals",
  "Extra Legroom",
  "Priority Check-in",
  "Lounge Access",
  "Blanket & Pillow",
  "Noise Cancelling Headphones",
  "Lie-flat Seats",
  "Personal Screen",
  "Power Outlets",
  "Snack Bar",
];

const aircraft = [
  "Boeing 737-800",
  "Boeing 777-300ER",
  "Boeing 787-9 Dreamliner",
  "Airbus A320",
  "Airbus A350-900",
  "Airbus A380-800",
];

function randomFromArray(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateFlights() {
  const flights = [];
  let counter = 1;

  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {

    for (const depAirport of airports) {

      for (const arrAirport of airports) {

        if (depAirport.code === arrAirport.code) continue;

        // 3 flights per day per route
        const departureSlots = [6, 12, 18];

        for (const hour of departureSlots) {

          const airline = randomFromArray(airlines);

          const depDate = new Date();
          depDate.setDate(depDate.getDate() + dayOffset);
          depDate.setHours(hour, Math.floor(Math.random() * 60), 0, 0);

          const duration = Math.floor(Math.random() * 600) + 60;
          const arrDate = new Date(depDate.getTime() + duration * 60000);

          const baseEconomy = Math.floor(Math.random() * 800) + 150;

          flights.push({
            flightNumber: `${airline.code}${String(counter++).padStart(6, '0')}`,
            airline,

            departure: {
              ...depAirport,
              time: depDate,
              terminal: `T${Math.floor(Math.random() * 4) + 1}`,
              gate: `A${Math.floor(Math.random() * 30) + 1}`
            },

            arrival: {
              ...arrAirport,
              time: arrDate,
              terminal: `T${Math.floor(Math.random() * 4) + 1}`,
              gate: `B${Math.floor(Math.random() * 30) + 1}`
            },

            duration,

            stops: 0,
            stopDetails: [],

            aircraft: randomFromArray(aircraft),

            pricing: {
              economy: {
                price: baseEconomy,
                seatsAvailable: 120,
                totalSeats: 180
              },
              business: {
                price: baseEconomy * 2,
                seatsAvailable: 25,
                totalSeats: 40
              },
              firstClass: {
                price: baseEconomy * 4,
                seatsAvailable: 8,
                totalSeats: 12
              }
            },

            amenities: [
              'In-flight WiFi',
              'Entertainment System',
              'USB Charging'
            ],

            status: 'scheduled',
            recurring: true,
            daysOfOperation: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
          });
        }
      }
    }
  }

  return flights;
}

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    await Flight.deleteMany({});
    console.log("Cleared existing flights");

    const flights = generateFlights();
    const chunkSize = 5000;

    for (let i = 0; i < flights.length; i += chunkSize) {
      const chunk = flights.slice(i, i + chunkSize);

      await Flight.insertMany(chunk, {
        ordered: false,
      });

      console.log(
        `Inserted ${Math.min(i + chunkSize, flights.length)} / ${flights.length}`,
      );
    }
    console.log(`✅ Seeded ${flights.length} flights successfully!`);

    await mongoose.connection.close();
    console.log("Database connection closed");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
}

seedDatabase();
