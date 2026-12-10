
export const INITIAL_ROOMS = [
  {
    id: '101',
    number: '101',
    name: 'The Limewash Atelier',
    category: 'Atelier Room',
    floor: 1,
    size: '34 m² / 365 sq ft',
    bedType: 'King Bed',
    price: 340,
    status: 'Available',
    capacity: 2,
    description:
      'Hand-troweled mineral limewash walls, raw Belgian linen drapery, and quiet courtyard light.',
    amenities: [
      'Courtyard View',
      'King Bed',
      'Rainfall Shower',
      'Aesop Amenities',
      'Pour-Over Coffee'
    ],
    image:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
    guest: null
  },
  {
    id: '102',
    number: '102',
    name: 'Salon Boiserie Room',
    category: 'Garden Deluxe',
    floor: 1,
    size: '42 m² / 450 sq ft',
    bedType: 'Super King',
    price: 420,
    status: 'Occupied',
    capacity: 2,
    description:
      'Classic Parisian wall paneling paired with curated vintage oil paintings and garden terrace access.',
    amenities: [
      'Private Terrace',
      'Super King',
      'Soaking Tub',
      'Curated Library',
      'Organic Minibar'
    ],
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
    guest: 'Camille Laurent'
  },
  {
    id: '103',
    number: '103',
    name: 'Olive Grove Sanctuary',
    category: 'Garden Deluxe',
    floor: 1,
    size: '45 m² / 485 sq ft',
    bedType: 'King Bed',
    price: 450,
    status: 'Available',
    capacity: 2,
    description:
      'French casement windows framed in deep olive velvet overlooking our century-old olive trees.',
    amenities: [
      'Olive Grove View',
      'King Bed',
      'French Balcony',
      'Linen Robes',
      'Vinyl Turntable'
    ],
    image:
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
    guest: null
  },
  {
    id: '201',
    number: '201',
    name: 'The OUYY Signature Suite',
    category: 'Signature Suite',
    floor: 2,
    size: '68 m² / 730 sq ft',
    bedType: 'Canopy King',
    price: 680,
    status: 'Occupied',
    capacity: 3,
    description:
      'Our corner residence featuring a separate sunlit parlor, travertine bath, and bespoke oak joinery.',
    amenities: [
      'Panoramic Corner',
      'Canopy King',
      'Travertine Bath',
      'Private Parlor',
      'Evening Aperitif'
    ],
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    guest: 'Henrik Lindqvist'
  },
  {
    id: '202',
    number: '202',
    name: 'Terracotta Loft',
    category: 'Atelier Room',
    floor: 2,
    size: '36 m² / 385 sq ft',
    bedType: 'Queen Bed',
    price: 360,
    status: 'Maintenance',
    capacity: 2,
    description:
      'Warm ochre plaster tones, exposed timber beams, and serene rooftop views across the old quarter.',
    amenities: [
      'Rooftop View',
      'Queen Bed',
      'Walk-in Stone Shower',
      'Writing Desk'
    ],
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
    guest: null
  },
  {
    id: '301',
    number: '301',
    name: 'Le Jardin Penthouse Suite',
    category: 'Signature Suite',
    floor: 3,
    size: '84 m² / 905 sq ft',
    bedType: 'Super King',
    price: 890,
    status: 'Available',
    capacity: 4,
    description:
      'Top-floor sanctuary with wrap-around planted loggia, fireplace lounge, and dedicated concierge.',
    amenities: [
      'Wrap-Around Loggia',
      'Wood Fireplace',
      'Freestanding Tub',
      'Private Dining'
    ],
    image:
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80',
    guest: null
  }
];

const dateOffset = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const INITIAL_RESERVATIONS = [
  {
    id: 'OY-4091',
    guestName: 'Camille Laurent',
    email: 'camille@ouyy.com',
    roomNumber: '102',
    roomName: 'Salon Boiserie Room',
    checkIn: dateOffset(-2),
    checkOut: dateOffset(1),
    guests: 2,
    totalAmount: 1680,
    status: 'Checked In'
  },
  {
    id: 'OY-4092',
    guestName: 'Henrik Lindqvist',
    email: 'henrik@nordicform.se',
    roomNumber: '201',
    roomName: 'The OUYY Signature Suite',
    checkIn: dateOffset(-3),
    checkOut: dateOffset(0),
    guests: 2,
    totalAmount: 2720,
    status: 'Checked In'
  },
  {
    id: 'OY-4093',
    guestName: 'Amara Okafor',
    email: 'amara@studio-okafor.com',
    roomNumber: '103',
    roomName: 'Olive Grove Sanctuary',
    checkIn: dateOffset(0),
    checkOut: dateOffset(3),
    guests: 2,
    totalAmount: 1800,
    status: 'Confirmed'
  },
  {
    id: 'OY-4094',
    guestName: 'Julian Mercer',
    email: 'j.mercer@mercerpress.co.uk',
    roomNumber: '301',
    roomName: 'Le Jardin Penthouse Suite',
    checkIn: dateOffset(1),
    checkOut: dateOffset(5),
    guests: 3,
    totalAmount: 3560,
    status: 'Pending'
  },
  {
    id: 'OY-4095',
    guestName: 'Elena Rostova',
    email: 'elena@rostova-art.ch',
    roomNumber: '101',
    roomName: 'The Limewash Atelier',
    checkIn: dateOffset(2),
    checkOut: dateOffset(5),
    guests: 1,
    totalAmount: 1020,
    status: 'Confirmed'
  }
];

export const INITIAL_CUSTOMERS = [
  {
    id: 'GST-01',
    name: 'Camille Laurent',
    email: 'camille@ouyy.com',
    phone: '+33 1 42 68 55 10',
    tier: "Founder's Circle",
    totalStays: 11,
    totalSpent: 14200,
    lastVisit: 'Nov 2026',
    preferences:
      'Feather-free pillows, morning espresso at 07:30, quiet garden wing'
  },
  {
    id: 'GST-02',
    name: 'Henrik Lindqvist',
    email: 'henrik@nordicform.se',
    phone: '+46 8 501 240 12',
    tier: "Founder's Circle",
    totalStays: 8,
    totalSpent: 11450,
    lastVisit: 'Nov 2026',
    preferences:
      'Corner suite, late checkout (14:00), sparkling mineral water'
  },
  {
    id: 'GST-03',
    name: 'Amara Okafor',
    email: 'amara@studio-okafor.com',
    phone: '+44 20 7946 0819',
    tier: 'Atelier Member',
    totalStays: 4,
    totalSpent: 4680,
    lastVisit: 'Oct 2026',
    preferences:
      'Extra linen throws, botanical bath salts, airport transfer'
  },
  {
    id: 'GST-04',
    name: 'Julian Mercer',
    email: 'j.mercer@mercerpress.co.uk',
    phone: '+44 20 7946 0392',
    tier: 'Atelier Member',
    totalStays: 3,
    totalSpent: 3890,
    lastVisit: 'Sep 2026',
    preferences:
      'High floor, curated local art guide, herbal tea selection'
  },
  {
    id: 'GST-05',
    name: 'Elena Rostova',
    email: 'elena@rostova-art.ch',
    phone: '+41 44 580 21 90',
    tier: 'Returning Guest',
    totalStays: 2,
    totalSpent: 1940,
    lastVisit: 'Jul 2026',
    preferences:
      'Early check-in when available, courtyard-facing room'
  }
];
