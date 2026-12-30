import crypto from 'crypto';
export const makeBookingCode=()=>`EVT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
