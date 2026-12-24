import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleEnquiryRequest } from './enquiry';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  return handleEnquiryRequest(req, res, 'property');
}
