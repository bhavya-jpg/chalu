export const routes={
 home:["/","मुखपृष्ठ"],consent:["/assistant","आवाज़ सहायक"],result:["/haq-card","हक़ पर्ची"],
 rights:["/rights","अपने हक़ जानें"],winter:["/winter","सर्दी का असर"],how:["/how-it-works","कैसे काम करता है"],about:["/about","हमारे बारे में"]
} as const;
export type PageName=keyof typeof routes;
export type Screen=PageName|"check"|"menu";
export const pageFor=(screen:Screen):PageName=>screen==="check"?"consent":screen==="menu"?"result":screen;
export const currentRoute=():PageName=> (Object.keys(routes) as PageName[]).find(key=>routes[key][0]===(location.pathname.replace(/\/$/,"")||"/"))??"home";
export type Navigate=(page:PageName)=>void;
