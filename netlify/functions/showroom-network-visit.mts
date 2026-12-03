import { handleShowroomNetworkVisit } from '../../lib/showroom-network-http.ts';

export default async (request: Request, context: { ip?: string }) =>
  handleShowroomNetworkVisit(request, context.ip);
