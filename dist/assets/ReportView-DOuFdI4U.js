import{j as e}from"./vendor-query-C9xQKhnw.js";import{e as f,f as y,a as x}from"./vendor-react-DEEJvxFK.js";import{A as b}from"./arrow-left-BY2mm6qS.js";import{D as _}from"./download-De9HjyYl.js";import{P as S}from"./printer-DBY_Ktfa.js";import{L as N}from"./loader-circle-B0mnVlWC.js";import{C as v}from"./circle-alert-C_EyZT6p.js";import"./index-CbROMoZz.js";import"./vendor-charts-Cyfm5ouP.js";function w(t){const l=["ehs_chemicals","non_ehs_chemicals","waste_streams","controlled_substances","hazardous_materials","missing_items","items"];for(const a of l)if(Array.isArray(t[a]))return t[a];return[t]}function C(t){if(t.length===0)return"";const l=Object.keys(t[0]);return[l.join(","),...t.map(n=>l.map(i=>{const r=n[i];if(r==null)return"";const c=Array.isArray(r)?r.join("; "):String(r);return c.includes(",")||c.includes('"')||c.includes(`
`)?`"${c.replace(/"/g,'""')}"`:c}).join(","))].join(`
`)}function A(t,l){const a=new Blob([t],{type:"text/csv;charset=utf-8;"}),n=URL.createObjectURL(a),i=document.createElement("a");i.href=n,i.download=l,i.click(),URL.revokeObjectURL(n)}function s(t){return t==null||t===""?"—":String(t)}function h(t){if(!t)return"—";try{return new Date(t).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"})}catch{return String(t)}}function k({data:t}){const l=t.ehs_chemicals??[],a=t.non_ehs_chemicals??[];return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Facility: ",e.jsx("strong",{children:s(t.facility_name)})]}),e.jsxs("span",{children:["Address: ",e.jsx("strong",{children:s(t.facility_address)})]}),e.jsxs("span",{children:["Reporting Year: ",e.jsx("strong",{children:s(t.reporting_year)})]}),e.jsxs("span",{children:["EHS Chemicals: ",e.jsx("strong",{children:l.length})]}),e.jsxs("span",{children:["Total Chemicals: ",e.jsx("strong",{children:s(t.total_chemicals)})]})]}),l.length>0&&e.jsxs(e.Fragment,{children:[e.jsx("h2",{children:"Section A — Extremely Hazardous Substances (EHS)"}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Chemical Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Quantity"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"State"}),e.jsx("th",{children:"Location"}),e.jsx("th",{children:"NFPA H/F/I"}),e.jsx("th",{children:"Storage Conditions"})]})}),e.jsx("tbody",{children:l.map(n=>e.jsxs("tr",{children:[e.jsx("td",{children:n.name}),e.jsx("td",{children:s(n.cas_number)}),e.jsx("td",{children:n.quantity}),e.jsx("td",{children:n.unit}),e.jsx("td",{children:s(n.physical_state)}),e.jsx("td",{children:s(n.location_name)}),e.jsxs("td",{children:[n.nfpa_health??"—","/",n.nfpa_flammability??"—","/",n.nfpa_instability??"—"]}),e.jsx("td",{children:s(n.storage_conditions)})]},n.id))})]})]}),a.length>0&&e.jsxs(e.Fragment,{children:[e.jsx("h2",{className:"rpt-page-break",children:"Section B — Non-EHS Hazardous Chemicals"}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Chemical Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Quantity"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"State"}),e.jsx("th",{children:"Location"}),e.jsx("th",{children:"GHS Signal"}),e.jsx("th",{children:"Storage Conditions"})]})}),e.jsx("tbody",{children:a.map(n=>e.jsxs("tr",{children:[e.jsx("td",{children:n.name}),e.jsx("td",{children:s(n.cas_number)}),e.jsx("td",{children:n.quantity}),e.jsx("td",{children:n.unit}),e.jsx("td",{children:s(n.physical_state)}),e.jsx("td",{children:s(n.location_name)}),e.jsx("td",{children:s(n.ghs_signal_word)}),e.jsx("td",{children:s(n.storage_conditions)})]},n.id))})]})]})]})}function D({data:t}){const l=t.waste_streams??[],a=l.filter(i=>i.status==="accumulating"),n=l.filter(i=>i.status!=="accumulating");return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Facility: ",e.jsx("strong",{children:s(t.facility_name)})]}),e.jsxs("span",{children:["Generator Status: ",e.jsx("strong",{children:s(t.generator_status)})]}),e.jsxs("span",{children:["Accumulating Streams: ",e.jsx("strong",{children:s(t.accumulating_count)})]}),e.jsxs("span",{children:["Overdue Streams: ",e.jsx("strong",{children:s(t.overdue_count)})]}),e.jsxs("span",{children:["Total Quantity: ",e.jsxs("strong",{children:[s(t.total_quantity_kg)," kg"]})]})]}),a.length>0&&e.jsxs(e.Fragment,{children:[e.jsx("h2",{children:"Active Accumulation (Open Streams)"}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Waste Code"}),e.jsx("th",{children:"Description"}),e.jsx("th",{children:"Quantity"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"Container"}),e.jsx("th",{children:"Location"}),e.jsx("th",{children:"Accum. Start"}),e.jsx("th",{children:"Days Acc."}),e.jsx("th",{children:"Overdue?"})]})}),e.jsx("tbody",{children:a.map(i=>e.jsxs("tr",{className:i.days_accumulating>90?"rpt-row-warn":"",children:[e.jsx("td",{children:e.jsx("strong",{children:i.waste_code})}),e.jsx("td",{children:i.waste_description}),e.jsx("td",{children:i.quantity}),e.jsx("td",{children:i.unit}),e.jsx("td",{children:s(i.container_type)}),e.jsx("td",{children:s(i.location_name)}),e.jsx("td",{children:h(i.accumulation_start)}),e.jsx("td",{children:i.days_accumulating}),e.jsx("td",{children:i.days_accumulating>90?"YES":"No"})]},i.id))})]})]}),n.length>0&&e.jsxs(e.Fragment,{children:[e.jsx("h2",{className:"rpt-page-break",children:"Disposed / Manifested Streams"}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Waste Code"}),e.jsx("th",{children:"Description"}),e.jsx("th",{children:"Quantity"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"Status"}),e.jsx("th",{children:"Manifest No."}),e.jsx("th",{children:"Disposal Date"})]})}),e.jsx("tbody",{children:n.map(i=>e.jsxs("tr",{children:[e.jsx("td",{children:e.jsx("strong",{children:i.waste_code})}),e.jsx("td",{children:i.waste_description}),e.jsx("td",{children:i.quantity}),e.jsx("td",{children:i.unit}),e.jsx("td",{children:i.status}),e.jsx("td",{children:s(i.manifest_number)}),e.jsx("td",{children:h(i.disposal_date)})]},i.id))})]})]})]})}function F({data:t}){const l=t.controlled_substances??[],a=t.by_schedule??{};return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Facility: ",e.jsx("strong",{children:s(t.facility_name)})]}),e.jsxs("span",{children:["DEA Registration: ",e.jsx("strong",{children:s(t.dea_registration)})]}),e.jsxs("span",{children:["Inventory Date: ",e.jsx("strong",{children:h(t.inventory_date)})]}),e.jsxs("span",{children:["Total Items: ",e.jsx("strong",{children:s(t.total_items)})]})]}),Object.entries(a).map(([n,i])=>e.jsxs("div",{children:[e.jsxs("h2",{className:n!==Object.keys(a)[0]?"rpt-page-break":"",children:["Schedule ",n," Controlled Substances"]}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Item Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Schedule"}),e.jsx("th",{children:"Qty on Hand"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"Location"}),e.jsx("th",{children:"Vendor"}),e.jsx("th",{children:"Lot No."}),e.jsx("th",{children:"Date Received"}),e.jsx("th",{children:"Usage Events"})]})}),e.jsx("tbody",{children:i.map(r=>e.jsxs("tr",{children:[e.jsx("td",{children:r.name}),e.jsx("td",{children:s(r.cas_number)}),e.jsx("td",{children:r.dea_schedule}),e.jsx("td",{children:r.quantity}),e.jsx("td",{children:r.unit}),e.jsx("td",{children:s(r.location_name)}),e.jsx("td",{children:s(r.vendor)}),e.jsx("td",{children:s(r.lot_number)}),e.jsx("td",{children:h(r.date_received)}),e.jsx("td",{children:r.usage_count})]},r.id))})]})]},n)),l.length===0&&e.jsx("p",{className:"rpt-empty",children:"No DEA-scheduled substances found in active inventory."})]})}function I({data:t}){const l=t.by_location??{};return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Facility: ",e.jsx("strong",{children:s(t.facility_name)})]}),e.jsxs("span",{children:["Total Hazardous Items: ",e.jsx("strong",{children:s(t.total_items)})]}),e.jsxs("span",{children:["High Health Hazard (NFPA ≥3): ",e.jsx("strong",{children:s(t.high_health_hazard)})]}),e.jsxs("span",{children:["High Flammability (NFPA ≥3): ",e.jsx("strong",{children:s(t.high_flammability)})]})]}),Object.entries(l).map(([a,n],i)=>e.jsxs("div",{children:[e.jsxs("h2",{className:i>0?"rpt-page-break":"",children:["Location: ",a]}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Chemical Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Qty"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"NFPA H"}),e.jsx("th",{children:"NFPA F"}),e.jsx("th",{children:"NFPA I"}),e.jsx("th",{children:"Special"}),e.jsx("th",{children:"DOT Class"}),e.jsx("th",{children:"UN No."}),e.jsx("th",{children:"Storage"})]})}),e.jsx("tbody",{children:n.map(r=>e.jsxs("tr",{children:[e.jsx("td",{children:r.name}),e.jsx("td",{children:s(r.cas_number)}),e.jsx("td",{children:r.quantity}),e.jsx("td",{children:r.unit}),e.jsx("td",{children:s(r.nfpa_health)}),e.jsx("td",{children:s(r.nfpa_flammability)}),e.jsx("td",{children:s(r.nfpa_instability)}),e.jsx("td",{children:s(r.nfpa_special)}),e.jsx("td",{children:s(r.dot_hazard_class)}),e.jsx("td",{children:s(r.dot_un_number)}),e.jsx("td",{children:s(r.storage_conditions)})]},r.id))})]})]},a)),Object.keys(l).length===0&&e.jsx("p",{className:"rpt-empty",children:"No hazardous materials meeting NFPA/DOT criteria found."})]})}function z({data:t}){const l=t.missing_items??[],a=t.items_with_sds_list??[];return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Total Active Items: ",e.jsx("strong",{children:s(t.total_active_items)})]}),e.jsxs("span",{children:["Items with SDS: ",e.jsx("strong",{children:s(t.items_with_sds)})]}),e.jsxs("span",{children:["Items Missing SDS: ",e.jsx("strong",{children:s(t.items_missing_sds)})]}),e.jsxs("span",{children:["Coverage: ",e.jsxs("strong",{children:[s(t.coverage_percentage),"%"]})]})]}),l.length>0&&e.jsxs(e.Fragment,{children:[e.jsxs("h2",{children:["Items Missing SDS Documentation (",l.length,")"]}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Item Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Vendor"}),e.jsx("th",{children:"Category"}),e.jsx("th",{children:"Action Required"})]})}),e.jsx("tbody",{children:l.map(n=>e.jsxs("tr",{className:"rpt-row-warn",children:[e.jsx("td",{children:n.name}),e.jsx("td",{children:s(n.cas_number)}),e.jsx("td",{children:s(n.vendor)}),e.jsx("td",{children:s(n.category_name)}),e.jsx("td",{children:"Obtain SDS from vendor"})]},n.id))})]})]}),a.length>0&&e.jsxs(e.Fragment,{children:[e.jsxs("h2",{className:"rpt-page-break",children:["Items with SDS on File (",a.length,")"]}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Item Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Vendor"}),e.jsx("th",{children:"Category"})]})}),e.jsx("tbody",{children:a.map(n=>e.jsxs("tr",{children:[e.jsx("td",{children:n.name}),e.jsx("td",{children:s(n.cas_number)}),e.jsx("td",{children:s(n.vendor)}),e.jsx("td",{children:s(n.category_name)})]},n.id))})]})]})]})}function E({data:t}){const l=t.by_category??{};return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-summary",children:[e.jsxs("span",{children:["Total Items: ",e.jsx("strong",{children:s(t.total_items)})]}),e.jsxs("span",{children:["Active Items: ",e.jsx("strong",{children:s(t.active_items)})]}),e.jsxs("span",{children:["Categories: ",e.jsx("strong",{children:Object.keys(l).length})]})]}),Object.entries(l).map(([a,n],i)=>e.jsxs("div",{children:[e.jsxs("h2",{className:i>0?"rpt-page-break":"",children:[a," (",n.length,")"]}),e.jsxs("table",{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Item Name"}),e.jsx("th",{children:"CAS No."}),e.jsx("th",{children:"Catalog No."}),e.jsx("th",{children:"Vendor"}),e.jsx("th",{children:"Qty"}),e.jsx("th",{children:"Unit"}),e.jsx("th",{children:"Location"}),e.jsx("th",{children:"Status"}),e.jsx("th",{children:"Expiration"}),e.jsx("th",{children:"EHS"}),e.jsx("th",{children:"Controlled"})]})}),e.jsx("tbody",{children:n.map(r=>e.jsxs("tr",{children:[e.jsx("td",{children:r.name}),e.jsx("td",{children:s(r.cas_number)}),e.jsx("td",{children:s(r.catalog_number)}),e.jsx("td",{children:s(r.vendor)}),e.jsx("td",{children:r.quantity}),e.jsx("td",{children:r.unit}),e.jsx("td",{children:s(r.location_name)}),e.jsx("td",{children:r.status}),e.jsx("td",{children:h(r.expiration_date)}),e.jsx("td",{children:r.is_ehs?"Yes":"No"}),e.jsx("td",{children:r.is_controlled?`Sch. ${r.dea_schedule}`:"No"})]},r.id))})]})]},a))]})}const R={"tier-ii":"EPCRA Tier II Annual Chemical Inventory Report",rcra:"RCRA Hazardous Waste Report",dea:"DEA Controlled Substance Biennial Inventory",hmmp:"Hazardous Materials Management Plan","sds-gap":"SDS Coverage Gap Analysis",inventory:"Full Chemical Inventory Report"};function Q(){const{type:t}=f(),l=y(),[a,n]=x.useState(null),[i,r]=x.useState(!0),[c,m]=x.useState(null);x.useEffect(()=>{if(!t)return;const o=sessionStorage.getItem(`report_${t}`);if(o)try{n(JSON.parse(o)),r(!1);return}catch{}fetch(`/api/reports/${t}`).then(d=>{if(!d.ok)throw new Error(`HTTP ${d.status}`);return d.json()}).then(d=>{n(d),r(!1)}).catch(d=>{m(d instanceof Error?d.message:"Unknown error"),r(!1)})},[t]);function p(){if(!a||!t)return;const o=w(a),d=C(o),g=new Date().toISOString().split("T")[0];A(d,`biopunk-${t}-${g}.csv`)}const j=R[t??""]??"Compliance Report",u=a?new Date(a.generated_at).toLocaleString("en-US",{year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"screen-toolbar flex items-center justify-between px-6 py-3 border-b sticky top-0 z-10",style:{background:"#f6faf7",borderColor:"rgba(74,124,89,0.18)"},children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsxs("button",{onClick:()=>l("/compliance/reports"),className:"inline-flex items-center gap-1.5 text-sm font-medium",style:{color:"#4A7C59",background:"none",border:"none",cursor:"pointer"},children:[e.jsx(b,{size:16}),"Reports"]}),e.jsx("span",{style:{color:"#aacaaf"},children:"/"}),e.jsx("span",{className:"text-sm font-medium",style:{color:"#1a2e1f"},children:j})]}),!i&&!c&&e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{onClick:p,className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium",style:{background:"transparent",color:"#4A7C59",border:"1px solid rgba(74,124,89,0.35)",cursor:"pointer"},children:[e.jsx(_,{size:14}),"Download CSV"]}),e.jsxs("button",{onClick:()=>window.print(),className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium",style:{background:"#4A7C59",color:"#fff",border:"none",cursor:"pointer"},children:[e.jsx(S,{size:14}),"Print"]})]})]}),e.jsxs("div",{id:"report-content",className:"rpt-container",children:[i&&e.jsxs("div",{className:"flex items-center justify-center gap-3 py-24",style:{color:"#4A7C59"},children:[e.jsx(N,{size:24,className:"animate-spin"}),e.jsx("span",{children:"Generating report…"})]}),c&&e.jsxs("div",{className:"flex items-center gap-3 py-24 justify-center",style:{color:"#dc2626"},children:[e.jsx(v,{size:20}),e.jsxs("span",{children:["Failed to load report: ",c]})]}),a&&!i&&!c&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"rpt-letterhead",children:[e.jsx("div",{className:"rpt-letterhead-name",children:"BioPunk Lab"}),e.jsx("div",{className:"rpt-letterhead-sub",children:"123 Innovation Drive, San Francisco, CA 94102 • EIN: 94-1234567"}),e.jsx("div",{className:"rpt-letterhead-title",children:j}),e.jsxs("div",{className:"rpt-letterhead-meta",children:["Generated: ",u," • Generated by: BioPunk IMS v1.0"]})]}),e.jsx("hr",{className:"rpt-rule"}),t==="tier-ii"&&e.jsx(k,{data:a}),t==="rcra"&&e.jsx(D,{data:a}),t==="dea"&&e.jsx(F,{data:a}),t==="hmmp"&&e.jsx(I,{data:a}),t==="sds-gap"&&e.jsx(z,{data:a}),t==="inventory"&&e.jsx(E,{data:a}),e.jsxs("div",{className:"rpt-signature",children:[e.jsxs("div",{children:[e.jsx("div",{className:"rpt-sig-line"}),e.jsx("div",{className:"rpt-sig-label",children:"Prepared by (Signature / Date)"})]}),e.jsxs("div",{children:[e.jsx("div",{className:"rpt-sig-line"}),e.jsx("div",{className:"rpt-sig-label",children:"Reviewed by EHS Officer (Signature / Date)"})]})]})]})]}),e.jsx("style",{children:`
        .rpt-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 32px 40px 64px;
          background: #fff;
          min-height: 100vh;
          color: #111;
          font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
        }

        .rpt-letterhead {
          text-align: center;
          margin-bottom: 24px;
        }
        .rpt-letterhead-name {
          font-size: 22px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #1a2e1f;
        }
        .rpt-letterhead-sub {
          font-size: 12px;
          color: #5a7a5f;
          margin-top: 2px;
        }
        .rpt-letterhead-title {
          font-size: 16px;
          font-weight: 600;
          margin-top: 14px;
          color: #1a2e1f;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .rpt-letterhead-meta {
          font-size: 11px;
          color: #888;
          margin-top: 4px;
        }
        .rpt-rule {
          border: none;
          border-top: 2px solid #2a4e30;
          margin: 20px 0;
        }

        .rpt-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 24px;
          background: #f6faf7;
          border: 1px solid #c8dece;
          border-radius: 6px;
          padding: 12px 16px;
          font-size: 12px;
          color: #333;
          margin-bottom: 20px;
        }
        .rpt-summary strong {
          color: #1a2e1f;
        }

        h2 {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #2a4e30;
          margin: 20px 0 8px;
          border-bottom: 1px solid #d0e4d4;
          padding-bottom: 4px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          margin-bottom: 16px;
        }
        thead tr {
          background: #2a4e30;
          color: #fff;
        }
        th {
          padding: 6px 8px;
          text-align: left;
          font-weight: 600;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }
        td {
          padding: 5px 8px;
          border-bottom: 1px solid #e8f0ea;
          color: #222;
        }
        tr:nth-child(even) td {
          background: #f9fcfa;
        }
        .rpt-row-warn td {
          background: #fff8e6 !important;
          color: #7a4a00;
        }

        .rpt-page-break {
          page-break-before: always;
        }

        .rpt-empty {
          font-size: 13px;
          color: #666;
          font-style: italic;
          padding: 12px 0;
        }

        .rpt-signature {
          margin-top: 48px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .rpt-sig-line {
          border-bottom: 1px solid #333;
          margin-bottom: 4px;
          height: 32px;
        }
        .rpt-sig-label {
          font-size: 10px;
          color: #666;
        }

        @media print {
          .screen-toolbar {
            display: none !important;
          }
          .rpt-container {
            padding: 16px 24px;
            max-width: 100%;
          }
          .rpt-page-break {
            page-break-before: always;
          }
          body {
            background: #fff !important;
          }
          @page {
            margin: 0.75in;
          }
        }
      `})]})}export{Q as ReportView};
