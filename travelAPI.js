const Amadeus = require('amadeus');

// Initialize Amadeus client
let amadeus;
let amadeusInitialized = false;

try {
  if (process.env.AMADEUS_API_KEY && process.env.AMADEUS_API_SECRET) {
    amadeus = new Amadeus({
      clientId: process.env.AMADEUS_API_KEY,
      clientSecret: process.env.AMADEUS_API_SECRET,
      hostname: 'test' // Use 'test' for development, 'production' for live
    });
    amadeusInitialized = true;
    console.log('✅ Amadeus API initialized successfully');
  } else {
    console.log('⚠️ Amadeus API credentials not found, using fallback mode');
  }
} catch (error) {
  console.error('❌ Failed to initialize Amadeus API:', error.message);
}

// Comprehensive airport code mapping
const AIRPORT_CODES = {
  // Indian cities
  'mumbai': 'BOM', 'bombay': 'BOM',
  'delhi': 'DEL', 'new delhi': 'DEL',
  'bangalore': 'BLR', 'bengaluru': 'BLR',
  'chennai': 'MAA', 'madras': 'MAA',
  'kolkata': 'CCU', 'calcutta': 'CCU',
  'hyderabad': 'HYD', 'hyderabad': 'HYD',
  'pune': 'PNQ',
  'ahmedabad': 'AMD',
  'kochi': 'COK', 'cochin': 'COK',
  'goa': 'GOI',
  'jaipur': 'JAI',
  'lucknow': 'LKO',
  'chandigarh': 'IXC',
  'bhubaneswar': 'BBI',
  'indore': 'IDR',
  'coimbatore': 'CJB',
  'nagpur': 'NAG',
  'vadodara': 'BDQ',
  'visakhapatnam': 'VTZ',
  'thiruvananthapuram': 'TRV',
  'srinagar': 'SXR',
  'amritsar': 'ATQ',
  'guwahati': 'GAU',
  'patna': 'PAT',
  'raipur': 'RPR',
  'ranchi': 'IXR',
  'mangalore': 'IXE',
  'tiruchirappalli': 'TRZ',
  'madurai': 'IXM',
  'agartala': 'IXA',
  'dibrugarh': 'DIB',
  'imphal': 'IMF',
  'jodhpur': 'JDH',
  'udaipur': 'UDR',
  'leh': 'IXL',
  'port blair': 'IXZ',
  
  // International cities
  'london': 'LHR', 'paris': 'CDG', 'dubai': 'DXB',
  'singapore': 'SIN', 'tokyo': 'NRT', 'new york': 'JFK',
  'los angeles': 'LAX', 'bangkok': 'BKK', 'kuala lumpur': 'KUL',
  'hong kong': 'HKG', 'sydney': 'SYD', 'melbourne': 'MEL',
  'amsterdam': 'AMS', 'frankfurt': 'FRA', 'zurich': 'ZUR',
  'vienna': 'VIE', 'rome': 'FCO', 'istanbul': 'IST',
  'doha': 'DOH', 'abu dhabi': 'AUH', 'toronto': 'YYZ',
  'vancouver': 'YVR', 'beijing': 'PEK', 'shanghai': 'PVG',
  'seoul': 'ICN', 'osaka': 'KIX', 'manila': 'MNL',
  'jakarta': 'CGK', 'ho chi minh city': 'SGN', 'hanoi': 'HAN',
  'taipei': 'TPE', 'kathmandu': 'KTM', 'colombo': 'CMB',
  'dhaka': 'DAC', 'cairo': 'CAI', 'casablanca': 'CMN'
};

// City names for hotel search
const CITY_NAMES = {
  'mumbai': 'Mumbai', 'bombay': 'Mumbai',
  'delhi': 'Delhi', 'new delhi': 'Delhi',
  'bangalore': 'Bangalore', 'bengaluru': 'Bangalore',
  'chennai': 'Chennai', 'madras': 'Chennai',
  'kolkata': 'Kolkata', 'calcutta': 'Kolkata',
  'hyderabad': 'Hyderabad',
  'pune': 'Pune',
  'ahmedabad': 'Ahmedabad',
  'kochi': 'Kochi', 'cochin': 'Kochi',
  'goa': 'Goa',
  'jaipur': 'Jaipur',
  'london': 'London',
  'paris': 'Paris',
  'dubai': 'Dubai',
  'singapore': 'Singapore',
  'tokyo': 'Tokyo',
  'new york': 'New York',
  'bangkok': 'Bangkok'
};

// Helper functions
function getAirportCode(cityName) {
  if (!cityName) return null;
  const normalizedCity = cityName.toLowerCase().trim();
  return AIRPORT_CODES[normalizedCity] || AIRPORT_CODES[normalizedCity.split(' ')[0]] || null;
}

function getCityName(cityName) {
  if (!cityName) return cityName;
  const normalizedCity = cityName.toLowerCase().trim();
  return CITY_NAMES[normalizedCity] || CITY_NAMES[normalizedCity.split(' ')[0]] || cityName;
}

function formatCurrency(amount, currency = 'INR') {
  if (!amount) return 'Price not available';
  return `${Math.round(parseFloat(amount))} ${currency}`;
}

function formatDuration(duration) {
  if (!duration) return 'Duration not available';
  
  // Parse ISO 8601 duration (PT2H30M)
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (match) {
    const hours = match[1] || '0';
    const minutes = match[2] || '0';
    return `${hours}h ${minutes}m`;
  }
  
  return duration;
}

// Flight search service
const flightService = {
  async searchFlights(origin, destination, departureDate, returnDate = null, passengers = 1) {
    try {
      console.log(`🔍 Searching flights: ${origin} → ${destination} on ${departureDate}`);
      
      // Get airport codes
      const originCode = getAirportCode(origin);
      const destinationCode = getAirportCode(destination);
      
      if (!originCode || !destinationCode) {
        console.log(`⚠️ Airport codes not found for ${origin} or ${destination}`);
        return this.createNoAirportResponse(origin, destination, originCode, destinationCode);
      }
      
      if (!amadeusInitialized) {
        console.log('⚠️ Amadeus API not initialized, using fallback');
        return this.getFallbackFlights(originCode, destinationCode, departureDate, origin, destination);
      }
      
      // Search for flight offers
      const response = await amadeus.shopping.flightOffersSearch.get({
        originLocationCode: originCode,
        destinationLocationCode: destinationCode,
        departureDate: departureDate,
        returnDate: returnDate,
        adults: passengers,
        max: 10,
        currencyCode: 'USD' // Amadeus works better with USD
      });
      
      if (!response.data || response.data.length === 0) {
        console.log('⚠️ No flights found in API response');
        return this.createNoFlightsResponse(origin, destination, departureDate);
      }
      
      // Format flight data
      const flights = this.formatFlightData(response.data, origin, destination);
      
      console.log(`✅ Found ${flights.length} flights from Amadeus API`);
      
      return {
        success: true,
        flights: flights,
        searchParams: {
          origin: origin,
          destination: destination,
          departureDate: departureDate,
          originCode: originCode,
          destinationCode: destinationCode
        }
      };
      
    } catch (error) {
      console.error('💥 Flight search error:', error);
      console.log('🔄 Falling back to demo data');
      return this.getFallbackFlights(null, null, departureDate, origin, destination);
    }
  },

  formatFlightData(apiData, origin, destination) {
    return apiData.map((offer, index) => {
      const itinerary = offer.itineraries[0];
      const segment = itinerary.segments[0];
      const lastSegment = itinerary.segments[itinerary.segments.length - 1];
      
      // Convert price from USD to INR (approximate)
      const priceInUSD = parseFloat(offer.price.total);
      const priceInINR = Math.round(priceInUSD * 83); // 1 USD ≈ 83 INR
      
      return {
        id: offer.id || `flight_${index}`,
        airline: this.getAirlineName(segment.carrierCode),
        airlineCode: segment.carrierCode,
        flightNumber: `${segment.carrierCode}${segment.number}`,
        aircraft: segment.aircraft?.code || 'Aircraft',
        departureTime: new Date(segment.departure.at).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }),
        arrivalTime: new Date(lastSegment.arrival.at).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }),
        departureDate: new Date(segment.departure.at).toLocaleDateString('en-IN'),
        arrivalDate: new Date(lastSegment.arrival.at).toLocaleDateString('en-IN'),
        duration: formatDuration(itinerary.duration),
        price: `${priceInINR} INR`,
        priceAmount: priceInINR,
        currency: 'INR',
        stops: itinerary.segments.length - 1,
        departureAirport: segment.departure.iataCode,
        arrivalAirport: lastSegment.arrival.iataCode,
        cabin: offer.travelerPricings[0]?.fareDetailsBySegment[0]?.cabin || 'ECONOMY',
        baggage: offer.travelerPricings[0]?.fareDetailsBySegment[0]?.includedCheckedBags?.quantity || 1,
        refundable: offer.pricingOptions?.refundableFare || false,
        bookingClass: 'Economy',
        validatingAirline: offer.validatingAirlineCodes?.[0] || segment.carrierCode
      };
    }).sort((a, b) => a.priceAmount - b.priceAmount);
  },

  getAirlineName(code) {
    const airlines = {
      'AI': 'Air India', '6E': 'IndiGo', 'SG': 'SpiceJet', 'UK': 'Vistara',
      'G8': 'Go First', 'IX': 'Air India Express', 'I5': 'AirAsia India',
      'QR': 'Qatar Airways', 'EK': 'Emirates', 'EY': 'Etihad Airways',
      'SQ': 'Singapore Airlines', 'TG': 'Thai Airways', 'CX': 'Cathay Pacific',
      'BA': 'British Airways', 'LH': 'Lufthansa', 'AF': 'Air France',
      'KL': 'KLM', 'TK': 'Turkish Airlines', 'SV': 'Saudi Arabian Airlines'
    };
    return airlines[code] || `${code} Airlines`;
  },

  createNoAirportResponse(origin, destination, originCode, destinationCode) {
    return {
      success: false,
      error: 'Airport not found',
      message: `Sorry, we couldn't find airport information for ${!originCode ? origin : destination}.`,
      suggestions: [
        'Try major city names (e.g., Mumbai, Delhi, Bangalore, Chennai)',
        'Check spelling of city names',
        'Use popular destinations like Delhi, Mumbai, Bangalore',
        'For international destinations, try: London, Paris, Dubai, Singapore'
      ]
    };
  },

  createNoFlightsResponse(origin, destination, departureDate) {
    return {
      success: false,
      error: 'No flights found',
      message: `No flights available from ${origin} to ${destination} on ${departureDate}`,
      suggestions: [
        'Try different dates - flights might be available on nearby dates',
        'Consider alternative airports in the same region',
        'Check if the destination has commercial flights',
        'Try booking directly with airlines for this route'
      ]
    };
  },

  getFallbackFlights(originCode, destinationCode, departureDate, origin, destination) {
    const basePrice = this.calculateBasePrice(origin, destination);
    const airlines = [
      { code: 'AI', name: 'Air India', priceMultiplier: 1.1 },
      { code: '6E', name: 'IndiGo', priceMultiplier: 0.9 },
      { code: 'SG', name: 'SpiceJet', priceMultiplier: 0.85 },
      { code: 'UK', name: 'Vistara', priceMultiplier: 1.2 },
      { code: 'G8', name: 'Go First', priceMultiplier: 0.8 }
    ];
    
    const flights = airlines.map((airline, index) => {
      const price = Math.round(basePrice * airline.priceMultiplier);
      const hour = 6 + (index * 3);
      
      return {
        id: `demo_${index + 1}`,
        airline: airline.name,
        airlineCode: airline.code,
        flightNumber: `${airline.code}${100 + index}`,
        aircraft: 'A320',
        departureTime: `${hour.toString().padStart(2, '0')}:${(index * 15).toString().padStart(2, '0')}`,
        arrivalTime: `${(hour + 2).toString().padStart(2, '0')}:${((index * 15) + 30).toString().padStart(2, '0')}`,
        departureDate: departureDate,
        arrivalDate: departureDate,
        duration: '2h 30m',
        price: `${price} INR`,
        priceAmount: price,
        currency: 'INR',
        stops: index > 2 ? 1 : 0,
        departureAirport: originCode || 'DEP',
        arrivalAirport: destinationCode || 'ARR',
        cabin: 'ECONOMY',
        baggage: 1,
        refundable: index % 2 === 0,
        bookingClass: 'Economy',
        validatingAirline: airline.code
      };
    });
    
    return {
      success: true,
      flights: flights,
      isDemo: true,
      message: 'Showing sample flight data. Real-time data will be available with proper API credentials.',
      searchParams: {
        origin: origin,
        destination: destination,
        departureDate: departureDate,
        originCode: originCode,
        destinationCode: destinationCode
      }
    };
  },

  calculateBasePrice(origin, destination) {
    const basePrices = { domestic: 6000, regional: 15000, international: 35000 };
    const indianCities = ['mumbai', 'delhi', 'bangalore', 'chennai', 'kolkata', 'hyderabad', 'pune', 'goa'];
    const isOriginIndian = indianCities.some(city => origin.toLowerCase().includes(city));
    const isDestIndian = indianCities.some(city => destination.toLowerCase().includes(city));
    
    if (isOriginIndian && isDestIndian) return basePrices.domestic;
    else if (isOriginIndian || isDestIndian) return basePrices.international;
    else return basePrices.regional;
  }
};

// Hotel search service
const hotelService = {
  async searchHotels(cityName, checkInDate, checkOutDate, guests = 1, rooms = 1) {
    try {
      console.log(`🏨 Searching hotels in ${cityName} from ${checkInDate} to ${checkOutDate}`);
      
      if (!amadeusInitialized) {
        console.log('⚠️ Amadeus API not initialized, using fallback');
        return this.getFallbackHotels(cityName, checkInDate, checkOutDate);
      }
      
      const formattedCityName = getCityName(cityName);
      
      // First, search for city locations
      const cityResponse = await amadeus.referenceData.locations.get({
        keyword: formattedCityName,
        subType: 'CITY'
      });
      
      if (!cityResponse.data || cityResponse.data.length === 0) {
        console.log(`⚠️ City not found: ${cityName}`);
        return this.createNoCityResponse(cityName);
      }
      
      const cityCode = cityResponse.data[0].iataCode;
      
      // Search for hotels
      const hotelResponse = await amadeus.shopping.hotelOffers.get({
        cityCode: cityCode,
        checkInDate: checkInDate,
        checkOutDate: checkOutDate,
        adults: guests,
        roomQuantity: rooms,
        priceRange: '50-1000',
        currency: 'USD',
        lang: 'EN'
      });
      
      if (!hotelResponse.data || hotelResponse.data.length === 0) {
        console.log('⚠️ No hotels found in API response');
        return this.createNoHotelsResponse(cityName, checkInDate, checkOutDate);
      }
      
      // Format hotel data
      const hotels = this.formatHotelData(hotelResponse.data, checkInDate, checkOutDate);
      
      console.log(`✅ Found ${hotels.length} hotels from Amadeus API`);
      
      return {
        success: true,
        hotels: hotels,
        searchParams: {
          city: cityName,
          checkInDate: checkInDate,
          checkOutDate: checkOutDate,
          guests: guests,
          rooms: rooms,
          cityCode: cityCode
        }
      };
      
    } catch (error) {
      console.error('💥 Hotel search error:', error);
      console.log('🔄 Falling back to demo data');
      return this.getFallbackHotels(cityName, checkInDate, checkOutDate);
    }
  },

  formatHotelData(apiData, checkInDate, checkOutDate) {
    const nights = this.calculateNights(checkInDate, checkOutDate);
    
    return apiData.map((hotel, index) => {
      const offer = hotel.offers[0];
      const room = offer.room;
      const price = offer.price;
      
      // Convert price from USD to INR
      const totalPriceUSD = parseFloat(price.total);
      const totalPriceINR = Math.round(totalPriceUSD * 83);
      const perNightINR = Math.round(totalPriceINR / nights);
      
      return {
        id: hotel.hotel.hotelId || `hotel_${index}`,
        name: hotel.hotel.name,
        chainCode: hotel.hotel.chainCode,
        rating: hotel.hotel.rating || '4.0',
        address: this.formatAddress(hotel.hotel.address),
        location: {
          latitude: hotel.hotel.geoCode?.latitude,
          longitude: hotel.hotel.geoCode?.longitude
        },
        amenities: hotel.hotel.amenities || ['WiFi', 'AC', 'Room Service'],
        room: {
          type: room.type,
          typeEstimated: room.typeEstimated?.category,
          description: room.description?.text || 'Comfortable room with modern amenities'
        },
        price: {
          currency: 'INR',
          total: totalPriceINR,
          base: totalPriceINR,
          perNight: perNightINR,
          taxes: price.taxes || []
        },
        policies: {
          cancellation: offer.policies?.cancellation || { type: 'FLEXIBLE' },
          paymentType: offer.policies?.paymentType || 'AT_PROPERTY',
          guarantee: offer.policies?.guarantee || { type: 'NONE' }
        },
        checkIn: checkInDate,
        checkOut: checkOutDate,
        available: true
      };
    }).sort((a, b) => a.price.total - b.price.total);
  },

  formatAddress(address) {
    if (!address) return 'Address not available';
    const parts = [];
    if (address.lines) parts.push(...address.lines);
    if (address.cityName) parts.push(address.cityName);
    if (address.countryCode) parts.push(address.countryCode);
    return parts.join(', ') || 'Address not available';
  },

  calculateNights(checkIn, checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  },

  createNoCityResponse(cityName) {
    return {
      success: false,
      error: 'City not found',
      message: `Sorry, we couldn't find hotel information for ${cityName}.`,
      suggestions: [
        'Try major city names (e.g., Mumbai, Delhi, Bangalore)',
        'Check spelling of the city name',
        'Use popular destinations like Mumbai, Delhi, Goa',
        'For international destinations, try: London, Paris, Dubai'
      ]
    };
  },

  createNoHotelsResponse(cityName, checkInDate, checkOutDate) {
    return {
      success: false,
      error: 'No hotels found',
      message: `No hotels available in ${cityName} for ${checkInDate} to ${checkOutDate}`,
      suggestions: [
        'Try different check-in/check-out dates',
        'Consider nearby cities or areas',
        'Check if there are any local events affecting availability',
        'Try extending your search dates'
      ]
    };
  },

  getFallbackHotels(cityName, checkInDate, checkOutDate) {
    const nights = this.calculateNights(checkInDate, checkOutDate);
    const basePrice = this.calculateHotelBasePrice(cityName);
    
    const hotelTypes = [
      { type: 'Budget Hotel', priceMultiplier: 0.6, rating: '3.5', amenities: ['WiFi', 'AC', '24/7 Reception'] },
      { type: 'Business Hotel', priceMultiplier: 1.0, rating: '4.0', amenities: ['WiFi', 'Business Center', 'Restaurant', 'Gym'] },
      { type: 'Boutique Hotel', priceMultiplier: 1.3, rating: '4.2', amenities: ['WiFi', 'Restaurant', 'Room Service', 'Concierge'] },
      { type: 'Luxury Hotel', priceMultiplier: 2.0, rating: '4.5', amenities: ['WiFi', 'Spa', 'Pool', 'Restaurant', 'Gym', 'Room Service'] },
      { type: 'Resort', priceMultiplier: 1.8, rating: '4.3', amenities: ['WiFi', 'Pool', 'Restaurant', 'Spa', 'Activities'] },
      { type: 'Heritage Hotel', priceMultiplier: 1.5, rating: '4.1', amenities: ['WiFi', 'Restaurant', 'Cultural Tours', 'Garden'] }
    ];
    
    const hotels = hotelTypes.map((hotel, index) => {
      const pricePerNight = Math.round(basePrice * hotel.priceMultiplier);
      const totalPrice = pricePerNight * nights;
      
      return {
        id: `demo_hotel_${index + 1}`,
        name: `${hotel.type} ${cityName}`,
        chainCode: 'INDEPENDENT',
        rating: hotel.rating,
        address: `Central ${cityName}, Near main attractions`,
        location: { latitude: null, longitude: null },
        amenities: hotel.amenities,
        room: {
          type: 'STANDARD',
          typeEstimated: 'STANDARD_ROOM',
          description: `Comfortable ${hotel.type.toLowerCase()} room with modern amenities`
        },
        price: {
          currency: 'INR',
          total: totalPrice,
          base: totalPrice,
          perNight: pricePerNight,
          taxes: []
        },
        policies: {
          cancellation: { type: 'FLEXIBLE' },
          paymentType: 'AT_PROPERTY',
          guarantee: { type: 'NONE' }
        },
        checkIn: checkInDate,
        checkOut: checkOutDate,
        available: true
      };
    });
    
    return {
      success: true,
      hotels: hotels,
      isDemo: true,
      message: 'Showing sample hotel data. Real-time data will be available with proper API credentials.',
      searchParams: {
        city: cityName,
        checkInDate: checkInDate,
        checkOutDate: checkOutDate
      }
    };
  },

  calculateHotelBasePrice(cityName) {
    const cityPricing = {
      'mumbai': 4000, 'delhi': 3500, 'bangalore': 3000, 'chennai': 2800,
      'hyderabad': 2500, 'pune': 2200, 'kolkata': 2000, 'goa': 3500,
      'jaipur': 2000, 'london': 12000, 'paris': 10000, 'dubai': 8000,
      'singapore': 9000, 'tokyo': 11000, 'new york': 15000, 'bangkok': 4000
    };
    
    const normalizedCity = cityName.toLowerCase();
    for (const [city, price] of Object.entries(cityPricing)) {
      if (normalizedCity.includes(city)) return price;
    }
    return 2500; // Default price
  }
};

module.exports = {
  flightService,
  hotelService,
  getAirportCode,
  getCityName,
  formatCurrency,
  formatDuration,
  amadeusInitialized
};