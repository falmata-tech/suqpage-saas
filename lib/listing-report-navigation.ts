export const listingReportFilters=[['active','Active'],['unassigned','Unassigned'],['needs_admin','Needs administrator'],['resolved','Resolved'],['dismissed','Dismissed']] as const;
export type ReportListView={status?:string;q?:string;page?:string};
export function reportListView(input:{status?:unknown;q?:unknown;page?:unknown}={}):ReportListView {
  const status=listingReportFilters.some(([key])=>key===input.status)?String(input.status):'active';
  const q=typeof input.q==='string'?input.q.trim().slice(0,120):'';
  const page=typeof input.page==='string'&&/^[1-9][0-9]{0,5}$/.test(input.page)?input.page:'';
  return {...(status!=='active'?{status}:{}),...(q?{q}:{}),...(page&&page!=='1'?{page}:{})};
}
export function isListingReportId(value:unknown):value is string|number{return (typeof value==='string'||typeof value==='number')&&/^[1-9][0-9]{0,15}$/.test(String(value))&&Number.isSafeInteger(Number(value));}
export function reportListHref(view:ReportListView={},notice:{saved?:string;error?:string}={}) {
  const params=new URLSearchParams({...reportListView(view),...notice});return '/dashboard/reports'+(params.size?'?'+params:'');
}
export function reportDetailHref(id:string|number,view:ReportListView={},notice:{saved?:string;error?:string}={}) {
  if(!isListingReportId(id))throw Error('Invalid report reference');
  const current=reportListView(view),params=new URLSearchParams(notice);
  for(const[key,value]of Object.entries(current))if(value)params.set('nav_'+key,value);
  return '/dashboard/reports/'+Number(id)+(params.size?'?'+params:'');
}

/** Bounded origin metadata for related record tasks; never a redirect destination. */
export function reportRelatedParams(view:ReportListView={}) {
  const current=reportListView(view);
  return Object.fromEntries(Object.entries(current).map(([key,value])=>['report_nav_'+key,value])) as Record<string,string>;
}
export function relatedReportView(input:{report_nav_status?:unknown;report_nav_q?:unknown;report_nav_page?:unknown}):ReportListView {
  return reportListView({status:input.report_nav_status,q:input.report_nav_q,page:input.report_nav_page});
}
