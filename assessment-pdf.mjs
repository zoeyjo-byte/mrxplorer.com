
const palette={ink:'#17131f',purple:'#6030bc',pink:'#b91960',pale:'#f3eff9',muted:'#514b5b',line:'#ded8e7',yellow:'#ffc107',white:'#ffffff'};
// Embedded typefaces give downloads and email attachments the same typography.
const readable=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/→/g,' -> ').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\n]/g,' ');

/** Render the complete assessment report as branded, paginated PDF bytes. */
export async function makePdf(report){
  const [{PDFDocument,rgb,PDFName,PDFString},{default:fontkit},{REGULAR,BOLD,SERIF},{LOGO_PNG}]=await Promise.all([import('./assets/vendor/pdf-lib-1.17.1.mjs'),import('./assets/vendor/fontkit-1.1.1.mjs'),import('./assets/mrxplorer-pdf-fonts.mjs'),import('./assets/mrxplorer-pdf-logo.mjs')]);
  const color=hex=>rgb(...hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255));
  const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
  const regular=await doc.embedFont(REGULAR);
  const bold=await doc.embedFont(BOLD);
  const serif=await doc.embedFont(SERIF);
  const logo=await doc.embedPng(LOGO_PNG);
  const width=612,height=792,left=46,right=566,content=right-left,bottom=58;
  const lines=report.split('\n');
  const title=readable(lines[0].replace(/^MRXplorer\s*\|\s*/,''));
  doc.setTitle(`MRXplorer | ${title}`);doc.setAuthor('MRXplorer');doc.setSubject('Your assessment answers and coaching profile');doc.setCreator('MRXplorer');
  let page,y,section='Your coaching profile';
  function text(s,x,at,{font=regular,size=10.5,fill=palette.ink}={}){page.drawText(readable(s),{x,y:at,font,size,color:color(fill)});}
  function newPage(showSection=true){
    page=doc.addPage([width,height]);
    page.drawRectangle({x:0,y:height-7,width,height:7,color:color(palette.purple)});
    const dimensions=logo.scale(142/logo.width);page.drawImage(logo,{x:left,y:height-65,width:dimensions.width,height:dimensions.height});
    text('YOUR WORK. YOUR NEXT STEP.',right-170,height-45,{size:8,font:bold,fill:palette.purple});
    page.drawLine({start:{x:left,y:height-82},end:{x:right,y:height-82},thickness:0.7,color:color(palette.line)});
    y=height-108;
    if(doc.getPageCount()>1&&showSection){text(section,left,y,{font:bold,size:10,fill:palette.purple});y-=27;}
  }
  function ensure(space){if(y-space<bottom)newPage();}
  function wrapped(value,font=regular,size=10.5,available=content){
    const output=[];
    for(const line of readable(value).split('\n')){
      let row='';
      for(const word of line.split(/\s+/).filter(Boolean)){
        if(font.widthOfTextAtSize(row?(row+' '+word):word,size)<=available){row=row?row+' '+word:word;continue;}
        if(row){output.push(row);row='';}
        if(font.widthOfTextAtSize(word,size)<=available){row=word;continue;}
        let chunk='';for(const character of word){if(font.widthOfTextAtSize(chunk+character,size)>available){output.push(chunk);chunk='';}chunk+=character;}row=chunk;
      }
      output.push(row);
    }
    return output;
  }
  function paragraph(value,{font=regular,size=10.5,fill=palette.ink,gap=9,indent=0,leading=15}={}){
    for(const row of wrapped(value,font,size,content-indent)){ensure(leading);text(row,left+indent,y,{font,size,fill});y-=leading;}y-=gap;
  }
  function heading(value,{size=21,gap=15}={}){ensure(66);paragraph(value,{font:serif,size,fill:palette.purple,leading:size+4,gap});}
  function label(value){ensure(35);paragraph(value,{font:bold,size:9,fill:palette.pink,leading:13,gap:3});}
  function sectionHeading(value){section=value;if(y<height-160)newPage(false);heading(value,{size:25,gap:12});}
  newPage();
  paragraph(title,{font:serif,size:29,leading:33,gap:12});
  paragraph('A practical starting point for your learning and coaching.',{size:12,leading:17,fill:palette.muted,gap:15});
  page.drawRectangle({x:left,y:y-4,width:54,height:4,color:color(palette.yellow)});y-=25;
  const metadata=lines.slice(1,lines.indexOf('COACHING PROFILE')).filter(Boolean);
  for(const item of metadata)paragraph(item,{size:8.5,leading:12,fill:palette.muted,gap:4});
  y-=12;heading('Your coaching profile',{size:23,gap:12});
  const body=report.slice(report.indexOf('COACHING PROFILE')+'COACHING PROFILE'.length);
  const [profileText,...answerParts]=body.split('\nYOUR ANSWERS');
  for(const block of profileText.trim().split(/\n\s*\n/)){
    const rows=block.split('\n').filter(Boolean);
    if(rows[0].startsWith('Suggested topics')){paragraph(rows.join(' '),{size:9,fill:palette.muted});continue;}
    const [area,...details]=rows;
    // Keep each short coaching area together when it fits on one page.
    const estimated=42+details.reduce((sum,line)=>sum+wrapped(line).length*15+14,0);
    ensure(Math.min(estimated,height-170));
    page.drawLine({start:{x:left,y:y+8},end:{x:right,y:y+8},thickness:2,color:color(palette.purple)});
    y-=15;paragraph(area,{font:serif,size:18,leading:23,gap:9});
    for(const line of details){
      if(line.startsWith('Suggested learning topic: ')){
        const value=line.slice('Suggested learning topic: '.length);
        const rows=wrapped(value,bold,10,content-24),boxHeight=rows.length*14+30;
        ensure(boxHeight+14);page.drawRectangle({x:left,y:y-boxHeight+11,width:content,height:boxHeight,color:color(palette.pale)});
        text('SUGGESTED LEARNING TOPIC',left+12,y-2,{font:bold,size:8,fill:palette.purple});
        y-=19;for(const row of rows){text(row,left+12,y,{font:bold,size:10});y-=14;}y-=15;
      }else if(line.startsWith('Next step: ')){label('TRY THIS NEXT');paragraph(line.slice(11));}
      else if(line.startsWith('Discuss: ')){paragraph('- '+line.slice(9),{size:10,indent:10,leading:14,gap:5});}
      else paragraph(line);
    }
    y-=15;
  }
  sectionHeading('Your complete answers');
  paragraph('Keep this record alongside your profile. Your answers provide the context for the suggested next steps.',{fill:palette.muted,size:10,gap:20});
  const answerText=answerParts.join('\nYOUR ANSWERS').trim();
  let number=0;
  for(const block of answerText.split(/\n\s*\n/)){
    const rows=block.split('\n').filter(Boolean);
    if(!rows.length)continue;
    if(rows[0].startsWith('Book time with Z:'))continue;
    ensure(75);number++;
    paragraph(`${String(number).padStart(2,'0')}  ${rows[0]}`,{font:bold,size:11,leading:16,fill:palette.purple,gap:7});
    for(const answer of rows.slice(1)){
      paragraph(answer,{indent:12,size:10.5,leading:15,gap:5});
    }
    y-=13;ensure(10);page.drawLine({start:{x:left,y:y+4},end:{x:right,y:y+4},thickness:0.5,color:color(palette.line)});y-=15;
  }
  const pages=doc.getPages();pages.forEach((p,i)=>{
    p.drawLine({start:{x:left,y:40},end:{x:right,y:40},thickness:0.5,color:color(palette.line)});
    p.drawText('MRXplorer  |  mrxplorer.com',{x:left,y:24,font:regular,size:8,color:color(palette.muted)});
    p.drawRectangle({x:right-160,y:14,width:115,height:20,color:color(palette.pale)});
    p.drawText('Book time with Z',{x:right-147,y:21,font:bold,size:8.5,color:color(palette.pink)});
    const link=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[right-160,14,right-45,34],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of('mailto:zjohnson@mrxplorer.com')}}));
    p.node.set(PDFName.of('Annots'),doc.context.obj([link]));
    p.drawText(`${i+1} / ${pages.length}`,{x:right-35,y:24,font:bold,size:8,color:color(palette.purple)});
  });
  return doc.save({useObjectStreams:false});
}
