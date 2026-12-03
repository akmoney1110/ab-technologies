import React from 'react';

export default function IllustratedSection({section, normalizeMediaUrl}) {
  const c = section.configuration || {};
  const layout = ['left','right','top','bottom'].includes(c.layout) ? c.layout : 'top';
  const side = layout === 'left' || layout === 'right';
  const size = {small:30,medium:45,large:65,full:100}[c.image_size] || 100;
  const url = normalizeMediaUrl(section.file || section.external_url);
  const safe = /^https?:\/\//i.test(url || '');
  const picture = <figure className="min-w-0 m-0" style={{width:'100%',maxWidth:side?'100%':`${size}%`,marginInline:c.alignment==='left'?'0 auto':c.alignment==='right'?'auto 0':'auto'}}>
    {safe ? <a href={url} target="_blank" rel="noopener noreferrer" className="block rounded-xl overflow-hidden bg-slate-50 dark:bg-white/5"><img src={url} alt={c.alt || section.title || 'Lesson illustration'} loading="lazy" className="w-full max-h-[650px] object-contain"/></a> : <p>Illustration unavailable.</p>}
    {c.caption && <figcaption className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">{c.caption}</figcaption>}
  </figure>;
  const text = section.content && <div className="min-w-0 whitespace-pre-wrap leading-8 break-words">{section.content}</div>;
  if (!text) return picture;
  const first = layout==='left'||layout==='top';
  return <div className={side?'grid grid-cols-1 md:grid-cols-[var(--lesson-columns)] items-center gap-6':'flex flex-col gap-4'} style={side?{'--lesson-columns':first?`minmax(0,${Math.min(size,65)}fr) minmax(0,${100-Math.min(size,65)}fr)`:`minmax(0,${100-Math.min(size,65)}fr) minmax(0,${Math.min(size,65)}fr)`}:undefined}>{first?<>{picture}{text}</>:<>{text}{picture}</>}</div>;
}
