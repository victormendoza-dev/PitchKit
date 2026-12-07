import type { GlossaryEntry } from '../types';

export const GLOSSARY_SEED: GlossaryEntry[] = [
  { id: 'g-1', es: 'presupuesto', en: 'quote', note: 'Precio cerrado que envías; no usar budget' },
  { id: 'g-2', es: 'cotización', en: 'estimate', note: 'Rango aproximado antes de cerrar scope' },
  { id: 'g-3', es: 'plazo', en: 'turnaround', note: 'Tiempo de entrega (ej. 72h turnaround)' },
  { id: 'g-4', es: 'entrega', en: 'deliverable', note: 'Resultado concreto que recibe el cliente' },
  { id: 'g-5', es: 'alcance', en: 'scope', note: 'Qué entra y qué no en el proyecto' },
  { id: 'g-6', es: 'adelanto', en: 'upfront payment', note: 'Pago inicial para arrancar' },
  { id: 'g-7', es: 'cambios incluidos', en: 'included revisions', note: 'Ej. 2 included revisions' },
  { id: 'g-8', es: 'reunión', en: 'call', note: 'Más natural que meeting para agencias' },
  { id: 'g-9', es: 'disponibilidad', en: 'availability', note: 'Ventana para empezar o hacer call' },
  { id: 'g-10', es: 'recargo por urgencia', en: 'rush fee', note: 'Extra por entrega acelerada' },
  { id: 'g-11', es: 'confidencialidad', en: 'NDA', note: 'Acuerdo de no divulgación' },
  { id: 'g-12', es: 'cliente final', en: 'end client', note: 'El cliente de la agencia' },
  { id: 'g-13', es: 'factura', en: 'invoice', note: 'Documento de cobro' },
  { id: 'g-14', es: 'mantenimiento', en: 'retainer', note: 'Fee mensual recurrente' },
];
