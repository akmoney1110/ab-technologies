import React from 'react';
import IllustratedSection from './IllustratedSection';
export default function LessonDocument({section,normalizeMediaUrl}){
 const blocks=section.configuration?.blocks;
 if(!Array.isArray(blocks))return null;
 return <div className="space-y-6 leading-8 break-words">{blocks.map((b,i)=>{
 const text=typeof b.text==='string'?b.text:'';
 if(b.type==='image')return <IllustratedSection key={i} section={{title:b.alt,content:text,file:b.url,configuration:{layout:b.layout,image_size:b.size,alignment:b.alignment,caption:b.caption,alt:b.alt}}} normalizeMediaUrl={normalizeMediaUrl}/>;
 if(b.type==='heading')return <h3 key={i} className="text-xl font-semibold text-[#10254C] dark:text-[#C4A265]">{text}</h3>;
 if(b.type==='note')return <aside key={i} className="border-l-4 border-[#C4A265] bg-[#F8F3E9] dark:bg-white/5 p-4 whitespace-pre-wrap">{text}</aside>;
 if(b.type==='code')return <pre key={i} className="overflow-auto bg-slate-900 text-white p-4 rounded-lg"><code>{text}</code></pre>;
 if(b.type==='list')return <ul key={i} className="list-disc pl-6">{text.split('\n').filter(Boolean).map((x,j)=><li key={j}>{x}</li>)}</ul>;
 if(b.type==='table')return <div key={i} className="overflow-x-auto"><table className="w-full border-collapse">{text.split('\n').filter(Boolean).map((r,j)=><React.Fragment key={j}>{j===0?<thead><tr>{r.split('|').map((c,k)=><th key={k} className="border p-2 bg-[#10254C] text-white">{c}</th>)}</tr></thead>:null}</React.Fragment>)}<tbody>{text.split('\n').filter(Boolean).slice(1).map((r,j)=><tr key={j}>{r.split('|').map((c,k)=><td key={k} className="border p-2">{c}</td>)}</tr>)}</tbody></table></div>;
 return <p key={i} className="whitespace-pre-wrap">{text}</p>;
 })}</div>
}
