// Pure HTML/data generator shared by the CMS and local publishing tools.
const ORIGIN='https://cardah-studios-corporate.boluafolabi360.workers.dev';
const GROUPS={architecture:'architecture-interiors',interior:'architecture-interiors',commercial:'architecture-interiors',branding:'creative-brand',digital:'digital-experiences'};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const text=(s,limit)=>{if(typeof s!=='string'||!s.trim()||s.length>limit)throw Error('Invalid text field');return s.trim()};
const replaceOnce=(s,pattern,value)=>{if(!pattern.test(s))throw Error('Unexpected website layout; publishing stopped');return s.replace(pattern,()=>value)};
export function validateProject(raw){
 const slug=text(raw.slug,80);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Invalid project slug');
 const category=text(raw.category,50);if(!Object.hasOwn(GROUPS,category))throw Error('Invalid category');
 if(!Array.isArray(raw.media)||raw.media.length<1||raw.media.length>20)throw Error('Select 1–20 project images');
 const media=raw.media.map(m=>{
  const image=text(m.image,200);
  if(!new RegExp('^assets/'+slug+'-[0-9]+\\.webp$').test(image))throw Error('Image filename does not match project slug');
  if(!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<1||m.height<1||m.width>4096||m.height>4096)throw Error('Invalid image dimensions');
  return {image,label:text(m.label,150),alt:text(m.alt,300),width:m.width,height:m.height};
 });
 if(new Set(media.map(x=>x.image)).size!==media.length)throw Error('Duplicate images');
 if(!Array.isArray(raw.sections)||raw.sections.length>8)throw Error('Invalid case study sections');
 const sections=raw.sections.map(s=>({heading:text(s.heading,100),body:text(s.body,5000)}));
 const publishedAt=String(raw.publishedAt);if(!/^\d{4}-\d{2}-\d{2}T/.test(publishedAt)||!Number.isFinite(Date.parse(publishedAt)))throw Error('Invalid publication time');
 return {title:text(raw.title,200),slug,category,type:text(raw.type,200),label:text(raw.label,150),service:text(raw.service,200),description:text(raw.description,3000),sections,media,featured:raw.featured===true,publishedAt};
}
function picture(m,prefix='',cls='',hero=false){
 return '<img'+(cls?' class="'+cls+'"':'')+' src="'+prefix+escape(m.image)+'" alt="'+escape(m.alt)+'" width="'+m.width+'" height="'+m.height+'" '+(hero?'fetchpriority="high"':'loading="lazy" decoding="async"')+' style="aspect-ratio:'+m.width+'/'+m.height+';height:auto;object-fit:contain">';
}
export function renderProject(raw,template){
 const p=validateProject(raw),h=p.media[0];const values={TITLE:escape(p.title),SLUG:p.slug,DESCRIPTION:escape(p.description),SERVICE:escape(p.service),LABEL:escape(p.label),HERO_PATH:escape(h.image),HERO:picture(h,'../','hero-image',true),SECTIONS:p.sections.map(s=>'<section class="portfolio-story"><h2>'+escape(s.heading)+'</h2><p>'+escape(s.body)+'</p></section>').join(''),COUNT:p.media.length,GALLERY:p.media.map((m,i)=>'<figure class="frame'+(i===0?' portfolio-full':'')+(m.height>m.width?' portfolio-portrait':'')+'">'+picture(m,'../')+'<figcaption>'+String(i+1).padStart(2,'0')+' / '+escape(m.label)+'</figcaption></figure>').join(''),YEAR:new Date(p.publishedAt).getUTCFullYear()};
 const rendered=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>{if(!Object.hasOwn(values,key))throw Error('Unknown template slot '+key);return String(values[key])});
 if(rendered.includes('{{')||!rendered.includes('class="hero-image"'))throw Error('Incomplete project template');
 return rendered;
}
function card(p,home=false){
 const href='projects/'+p.slug+'.html',item=p.media[0],image=picture(item),mark=' data-portfolio-slug="'+p.slug+'"';
 if(home)return '<article class="project-feature reverse fade"'+mark+'><a class="feature-img" href="'+href+'">'+image+'</a><div class="feature-copy"><span class="kicker">'+escape(p.label)+'</span><div><h3>'+escape(p.title)+'</h3><p>'+escape(p.description)+'</p></div><a class="button" href="'+href+'">VIEW PROJECT</a></div></article>';
 return '<article class="archive-card" data-category="'+escape(p.category)+'"'+mark+'><a class="archive-image" href="'+href+'">'+image+'</a><div class="archive-copy"><span class="kicker">'+escape(p.label)+'</span><h3>'+escape(p.title)+'</h3><p>'+escape(p.description)+'</p><a class="button" href="'+href+'">VIEW PROJECT</a></div></article>';
}
function removeManaged(s,slug){return s.replace(new RegExp('<article\\b[^>]*data-portfolio-slug="'+slug+'"[^>]*>[\\s\\S]*?<\\/article>','g'),'')}
export function publishProject(raw,source,template){
 const p=validateProject(raw),group=GROUPS[p.category];
 let archive=removeManaged(source.archive,p.slug),home=removeManaged(source.home,p.slug);
 // An unmanaged project cannot be silently replaced.
 if(archive.includes('projects/'+p.slug+'.html'))throw Error('Slug already belongs to an existing project');
 const sections=/<section class="archive-collection" data-collection="([^"]+)"[\s\S]*?<\/section>/g;
 let inserted=false,total=0;const counts={};
 archive=archive.replace(sections,(block,key)=>{
  if(key===group){const anchor='<div class="archive-grid">';if(!block.includes(anchor))throw Error('Archive grid missing');block=block.replace(anchor,anchor+card(p));inserted=true}
  const count=(block.match(/class="archive-card"/g)||[]).length;counts[key]=count;total+=count;
  return block.replace(/(<span class="archive-collection-count">)\d+ PROJECTS(<\/span>)/,(_,a,b)=>a+count+' PROJECTS'+b);
 });
 if(!inserted)throw Error('No matching archive collection');
 archive=archive.replace(/(<button[^>]*data-filter="([^"]+)"[^>]*>[^<]*<span>)\d+(<\/span>)/g,(_,a,key,b)=>a+(key==='all'?total:counts[key]??0)+b);
 archive=replaceOnce(archive,/<p class="mono" id="archive-count" aria-live="polite">[^<]*<\/p>/,'<p class="mono" id="archive-count" aria-live="polite">'+total+' projects across '+Object.keys(counts).length+' collections</p>');
 if(p.featured){
  const match=home.match(/<article class="project-feature[^"]*"[^>]*>/);if(!match)throw Error('Home featured projects missing');home=home.replace(match[0],card(p,true)+match[0]);
 }
 home=home.replace(/EXPLORE ALL \d+ PROJECTS/g,'EXPLORE ALL '+total+' PROJECTS');
 const catalog=JSON.parse(source.catalog.replace(/^\s*window\.CARDAH_PROJECTS\s*=\s*/,'').trim().replace(/;$/,''));
 const prior=catalog.find(x=>x.slug===p.slug);
 if(prior&&!prior.portfolioManaged)throw Error('Slug already exists in legacy catalog');
 const next=catalog.filter(x=>x.slug!==p.slug);const order=Math.max(0,...next.map(x=>Number(x.displayOrder)||0))+1;
 const first=p.media[0];next.unshift({title:p.title,slug:p.slug,type:p.type,category:p.category,label:p.label,image:first.image,imageAlt:first.alt,views:p.media.map(m=>({label:m.label,image:m.image,alt:m.alt})),service:p.service,description:p.description,publishedAt:p.publishedAt,sortOrder:order,displayOrder:order,portfolioManaged:true});
 const url=ORIGIN+'/projects/'+p.slug+'.html';
 let sitemap=source.sitemap.replace(new RegExp('\\s*<url><loc>'+url.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&')+'<\\/loc><\\/url>','g'),'');
 sitemap=replaceOnce(sitemap,/<\/urlset>/,'  <url><loc>'+url+'</loc></url>\n</urlset>');
 return {'public/index.html':home,'public/projects.html':archive,'public/assets/projects-data.js':'window.CARDAH_PROJECTS = '+JSON.stringify(next,null,2)+';\n','public/sitemap.xml':sitemap,['public/projects/'+p.slug+'.html']:renderProject(p,template)};
}
