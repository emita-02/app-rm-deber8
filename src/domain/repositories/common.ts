/** Contrato de cancelación de suscripciones en tiempo real. */
export type Unsubscribe = () => void;

/** Estado de la conexión en tiempo real, independiente del proveedor. */
export type RealtimeStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
