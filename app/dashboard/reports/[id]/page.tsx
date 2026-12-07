import {notFound} from 'next/navigation';
import ListingReportWorkspace from '@/components/ListingReportWorkspace';
import {isListingReportId} from '@/lib/listing-report-navigation';
export const dynamic='force-dynamic';
export default async function Report({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string|undefined>>}) {
  const [{id},query]=await Promise.all([params,searchParams]);if(!isListingReportId(id))notFound();
  return <ListingReportWorkspace id={id} query={query}/>;
}
