import {notFound,redirect} from 'next/navigation';
import ListingReportWorkspace from '@/components/ListingReportWorkspace';
import {isListingReportId,reportDetailHref,reportListView} from '@/lib/listing-report-navigation';
export const dynamic='force-dynamic';
export default async function Reports({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
  const query=await searchParams;
  if(query.report){if(!isListingReportId(query.report))notFound();redirect(reportDetailHref(query.report,reportListView(query),{...(typeof query.error==='string'?{error:query.error.slice(0,240)}:{}),...(query.saved==='1'?{saved:'1'}:{})}));}
  return <ListingReportWorkspace query={query}/>;
}
