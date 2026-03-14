import{j as e}from"./vendor-query-C9xQKhnw.js";import{c as o}from"./utils-DZ31lvl4.js";import{G as m}from"./GlassCard-CuqqElSN.js";import{M as x}from"./minus-BCKGNk3L.js";import{c as t}from"./index-CbROMoZz.js";/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=t("TrendingDown",[["polyline",{points:"22 17 13.5 8.5 8.5 13.5 2 7",key:"1r2t7k"}],["polyline",{points:"16 17 22 17 22 11",key:"11uiuu"}]]);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=t("TrendingUp",[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17",key:"126l90"}],["polyline",{points:"16 7 22 7 22 13",key:"kwv8wd"}]]),u={up:{icon:f,color:"text-green-600"},down:{icon:p,color:"text-red-500"},flat:{icon:x,color:"text-[#8A9B90]"}};function w({title:i,value:r,change:s,icon:l,trend:c="flat",className:a}){const n=u[c],d=n.icon;return e.jsxs(m,{className:o("flex items-start gap-4",a),hoverable:!1,children:[e.jsx("div",{className:"flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl",style:{background:"#E8F5EC"},children:e.jsx(l,{size:22,style:{color:"#2D7A4F"}})}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("p",{className:"text-xs font-medium uppercase tracking-wide truncate",style:{color:"#5A6E62"},children:i}),e.jsx("p",{className:"text-2xl font-bold mt-1 leading-tight",style:{color:"#1A2E23"},children:r}),s!=null&&e.jsxs("div",{className:"flex items-center gap-1 mt-1.5",children:[e.jsx(d,{size:14,className:n.color}),e.jsxs("span",{className:o("text-xs font-medium",n.color),children:[s>0?"+":"",s.toFixed(1),"%"]})]})]})]})}export{w as M,f as T};
