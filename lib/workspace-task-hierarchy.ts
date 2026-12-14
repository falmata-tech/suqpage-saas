/** Shared task names and destinations; authority remains with each route/command. */
export const ownerTaskGroups = [
  {label:'Showroom and inquiries',items:[
    {label:'Your showroom',section:'showroom',href:'/dashboard/profile/showroom',icon:'shop',description:'Preview and edit your showroom.'},
    {label:'Products',section:'products',href:'/dashboard/products',icon:'package',description:'Add and update your products.'},
    {label:'Inbox',section:'inquiries',href:'/dashboard/inquiries',icon:'chat',description:'Read customer inquiries and follow up.'},
  ]},
  {label:'Business information',items:[
    {label:'Business details',section:'business',href:'/dashboard/business',icon:'shop',description:'Name, category and business location.'},
    {label:'Producer verification',section:'producer-verification',href:'/dashboard/producer-verification',icon:'shield',description:'Submit evidence and follow your review.'},
  ]},
  {label:'Account and support',items:[
    {label:'Account settings',section:'settings',href:'/dashboard/account',icon:'user',description:'Private details and sign-in.'},
    {label:'Support',section:'support',href:'/dashboard/support',icon:'headphones',description:'Chat with the AfricMade support team.'},
  ]},
] as const;
export const productEditorPanels = [
  {id:'details',label:'Product details'},
  {id:'pricing',label:'Pricing and orders'},
  {id:'media',label:'Photos and videos'},
  {id:'publishing',label:'Availability and visibility'},
] as const;
export type ProductEditorPanel = typeof productEditorPanels[number]['id'];
export function isProductEditorPanel(value:unknown): value is ProductEditorPanel {
  return productEditorPanels.some(panel=>panel.id===value);
}
