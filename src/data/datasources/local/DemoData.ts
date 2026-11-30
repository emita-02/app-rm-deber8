import type { DbRecord } from '../DatasourceContracts';

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const DEMO_CUSTOMER_ID = 'cliente-demo';
export const DEMO_VENDOR_ID = 'vendedor-demo';

export const demoProducts: DbRecord[] = [
  {
    id: 'p-1',
    name: 'Desayuno Sorpresa al Atardecer',
    description:
      'Una bandeja cálida para empezar el día con una sonrisa: pan artesanal, jugo fresco y una nota escrita a mano.',
    price: 42.5,
    image_url: unsplash('photo-1533089860892-a7c6f0a88666'),
    category: 'Desayunos',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'p-2',
    name: 'Cesta Mágica de Frutas',
    description:
      'Fruta de temporada seleccionada una a una, decorada con cintas y una dedicatoria personalizada.',
    price: 38,
    image_url: unsplash('photo-1619566636858-adf3ef46400b'),
    category: 'Desayunos',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-01-15T09:00:00.000Z',
  },
  {
    id: 'p-3',
    name: 'Pastel "Feliz Día"',
    description:
      'Un pastel tierno con tu mensaje en fondant, velas mágicas y una cajita de bombones sorpresa.',
    price: 56,
    image_url: unsplash('photo-1578985545062-69928b1d9587'),
    category: 'Sorpresas',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-01-20T09:00:00.000Z',
  },
  {
    id: 'p-4',
    name: 'Café con Amor',
    description:
      'Café de especialidad, leche cremosa y galletas caseras. Ideal para enviar un abrazo en forma de desayuno.',
    price: 29.9,
    image_url: unsplash('photo-1495474472287-4d71bcdd2085'),
    category: 'Desayunos',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-02-02T09:00:00.000Z',
  },
  {
    id: 'p-5',
    name: 'Globos y Notas Secretas',
    description:
      'Un arreglo de globos con sobres plegados a mano. Cada globo guarda una razón para sonreír.',
    price: 34.5,
    image_url: unsplash('photo-1531058020387-3be344556be6'),
    category: 'Sorpresas',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-02-08T09:00:00.000Z',
  },
  {
    id: 'p-6',
    name: 'Desayuno para Dos',
    description:
      'Dos bandejas a juego, flores frescas y una tarjeta para compartir un momento inolvidable.',
    price: 49,
    image_url: unsplash('photo-1525351484163-7529414344d8'),
    category: 'Personalizados',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-02-14T09:00:00.000Z',
  },
  {
    id: 'p-7',
    name: 'Chocolates con Dedicatoria',
    description:
      'Bombones artesanales con envoltorio personalizado. Dulce, elegante y hecho para sorprender.',
    price: 27,
    image_url: unsplash('photo-1511381939415-e44015466834'),
    category: 'Sorpresas',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-02-20T09:00:00.000Z',
  },
  {
    id: 'p-8',
    name: 'Vela Aromática Mágica',
    description:
      'Vela de cera de soja con etiqueta con tu nombre y una frase que ilumina cualquier rincón.',
    price: 24.5,
    image_url: unsplash('photo-1603006905003-be475563bc59'),
    category: 'Personalizados',
    vendor_id: DEMO_VENDOR_ID,
    is_active: true,
    created_at: '2026-03-01T09:00:00.000Z',
  },
];

export const demoConversations: DbRecord[] = [
  {
    id: 'demo-conv-1',
    customer_id: DEMO_CUSTOMER_ID,
    vendor_id: DEMO_VENDOR_ID,
    product_id: 'p-1',
    last_message: '¿Podemos poner una nota con su nombre?',
    last_message_at: '2026-03-12T10:32:00.000Z',
    created_at: '2026-03-12T09:50:00.000Z',
    updated_at: '2026-03-12T10:32:00.000Z',
  },
  {
    id: 'demo-conv-2',
    customer_id: 'cliente-marina',
    vendor_id: DEMO_VENDOR_ID,
    product_id: 'p-3',
    last_message: 'Listísimo, ¡gracias por la dedicatoria!',
    last_message_at: '2026-03-11T18:12:00.000Z',
    created_at: '2026-03-11T17:40:00.000Z',
    updated_at: '2026-03-11T18:12:00.000Z',
  },
  {
    id: 'demo-conv-3',
    customer_id: 'cliente-lucas',
    vendor_id: DEMO_VENDOR_ID,
    product_id: 'p-5',
    last_message: '¿Hacen entrega el sábado por la mañana?',
    last_message_at: '2026-03-10T12:05:00.000Z',
    created_at: '2026-03-10T11:30:00.000Z',
    updated_at: '2026-03-10T12:05:00.000Z',
  },
];

export const demoMessages: DbRecord[] = [
  {
    id: 'demo-msg-1',
    conversation_id: 'demo-conv-1',
    sender_id: DEMO_CUSTOMER_ID,
    sender_role: 'customer',
    content: '¡Hola! Me encantó el desayuno de la foto ¿es personalizable?',
    created_at: '2026-03-12T10:02:00.000Z',
    read: true,
  },
  {
    id: 'demo-msg-2',
    conversation_id: 'demo-conv-1',
    sender_id: DEMO_VENDOR_ID,
    sender_role: 'vendor',
    content: '¡Hola! Sí, podemos escribir la nota que tú quieras, incluso con su nombre.',
    created_at: '2026-03-12T10:10:00.000Z',
    read: true,
  },
  {
    id: 'demo-msg-3',
    conversation_id: 'demo-conv-1',
    sender_id: DEMO_CUSTOMER_ID,
    sender_role: 'customer',
    content: '¿Podemos poner una nota con su nombre?',
    created_at: '2026-03-12T10:32:00.000Z',
    read: false,
  },
  {
    id: 'demo-msg-4',
    conversation_id: 'demo-conv-2',
    sender_id: 'cliente-marina',
    sender_role: 'customer',
    content: 'Quisiera el pastel con una frase especial.',
    created_at: '2026-03-11T17:45:00.000Z',
    read: true,
  },
  {
    id: 'demo-msg-5',
    conversation_id: 'demo-conv-2',
    sender_id: DEMO_VENDOR_ID,
    sender_role: 'vendor',
    content: 'Listísimo, ¡gracias por la dedicatoria!',
    created_at: '2026-03-11T18:12:00.000Z',
    read: true,
  },
  {
    id: 'demo-msg-6',
    conversation_id: 'demo-conv-3',
    sender_id: 'cliente-lucas',
    sender_role: 'customer',
    content: '¿Hacen entrega el sábado por la mañana?',
    created_at: '2026-03-10T12:05:00.000Z',
    read: true,
  },
];
