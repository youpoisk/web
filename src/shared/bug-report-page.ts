import{readRoute}from'./public-routes.ts';
/** Store only a supported internal route, never callback/search secrets. */
export function bugReportPage(href:string):string{
 const url=new URL(href),base=/^\/[A-Za-z0-9_./-]*$/.test(url.pathname)&&!url.pathname.includes('..')&&!url.pathname.includes('//')?url.pathname:'/';
 const route=readRoute(href).split('?')[0];
 return base+(/^\/[A-Za-z0-9_./-]*$/.test(route)&&!route.includes('..')&&!route.includes('//')&&route!=='/'?'#'+route:'');
}
