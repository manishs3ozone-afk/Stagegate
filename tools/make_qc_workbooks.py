import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule, FormulaRule
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','qc','xlsx')
os.makedirs(OUT,exist_ok=True)
F='Arial'
INK='1A1A1A';RED='E8251A';GREY='D5DBE0';FILL='FFF2CC'
thin=Side(style='thin',color='9AA5AD');B=Border(left=thin,right=thin,top=thin,bottom=thin)
inp=PatternFill('solid',fgColor=FILL);hdr=PatternFill('solid',fgColor=INK);sub=PatternFill('solid',fgColor=GREY)
def font(**k):return Font(name=F,size=k.pop('size',10),**k)
W=lambda **k:Alignment(wrap_text=True,vertical='center',**k)

# (no, id, file title, stage name, gate, done by, checked by, checklist[(point, requirement, method)], measurement kind)
S=[
('01','tech','Technical spec sheet','Technical specification sheet','Spec approval','Ganesh','Manish Sharma',[
 ('Customer / market requirement captured','As per enquiry / marketing brief','Document review'),
 ('Product capacity (litres)','As per requirement','Spec sheet'),
 ('External dimensions (H × W × D)','As per requirement','Spec sheet'),
 ('Internal dimensions (H × W × D)','As per requirement','Spec sheet'),
 ('Fire rating requirement','Time / temperature rating stated','Spec sheet'),
 ('Security / burglary grade','Grade stated','Spec sheet'),
 ('Lock type','Electronic / manual / dual, model stated','Spec sheet'),
 ('Kit specification sheet','Electronic kit & manual lock details attached','Kit spec sheet'),
 ('Body & door sheet material and thickness','Grade and mm stated','Spec sheet'),
 ('Finish and colour','Powder coat / liquid paint, shade code','Spec sheet'),
 ('Target weight','kg stated','Spec sheet'),
 ('Standards / certification','IS / EN or customer standard stated','Spec sheet'),
 ('Packaging requirement','Box, foam, wooden crate stated','Spec sheet'),
 ('Target cost and launch date','Stated and agreed','Spec sheet'),
 ('Uploaded to Data Center','Tech spec + kit spec sheets uploaded','App')],None),
('02','design','Design review','Design: 3D model, drawings, BOM','Design review','Design lead','Manish Sharma',[
 ('3D model complete','Matches technical specification sheet','CAD review'),
 ('External and internal dimensions','As per tech spec','CAD measure'),
 ('Sheet material and thickness on drawings','As per tech spec','Drawing review'),
 ('DXF flat patterns','Generated for every sheet-metal part','File check'),
 ('Bend allowance / K-factor','Verified for each thickness','Trial / calculation'),
 ('Bending drawings','Bend sequence, angles and flange lengths shown','Drawing review'),
 ('Fabrication drawings','Weld symbols, sizes and sequence shown','Drawing review'),
 ('Locking mechanism fit','Bolt throw and clearances checked in 3D','CAD review'),
 ('Hinge and door clearance','Door opens ≥ 90°, uniform gap','CAD review'),
 ('Infill cavity (fire safes)','Volume and fill holes defined','CAD review'),
 ('Engineering BOM','All parts, qty, material listed','BOM review'),
 ('Manufacturing BOM','Process routing and raw material listed','BOM review'),
 ('Part numbers and revisions','Unique part no., current revision','Drawing review'),
 ('Packaging design','Box, EPE foam, manual, pouch designs done','Drawing review'),
 ('Uploaded to Data Center','EBOM, MBOM, DXF, bending, fabrication drawings','App')],None),
('03','bop','BOP tools and imports','BOP, tools & imported parts development','All parts received & approved','Purchase / Tool room / Import','Manish Sharma',[
 ('Purchase: vendor-developed parts','All parts received as per drawing','Incoming inspection'),
 ('Tool room: tools and fixtures','Made as per drawing, trial done','Trial'),
 ('Import: electronic kits','Received, quantity and model correct','Incoming inspection'),
 ('Electronic kit function test','Code entry, override key, battery, alarm work','Function test'),
 ('Import: manual locks','Received, key sets complete','Incoming inspection'),
 ('Manual lock operation','Smooth with all keys, no play','Function test'),
 ('Certificates / test reports','COC / test certificate received','Document review'),
 ('Part measurements','Recorded in the BOP parts sheet','See "BOP parts" sheet')],'bop'),
('04','mat','Material issue PPC','Material issue as per design requirement (PPC)','Material check: grade, thickness & quantity as per BOM','Ashish (PPC)','Ajay',[
 ('Material grade','As per manufacturing BOM (CRCA / HR / GI / SS)','Mill test certificate'),
 ('Sheet thickness','As per BOM, within tolerance','Micrometer – see "Measurements"'),
 ('Sheet size','As per nesting plan','Measuring tape'),
 ('Quantity issued','Matches manufacturing BOM','Count'),
 ('Surface condition','No rust, pitting, deep scratches','Visual'),
 ('Flatness','No wavy / bent sheets','Visual / straight edge'),
 ('Mill test certificate','Available and matches grade','Document'),
 ('Heat / batch number recorded','Recorded for traceability','Document')],'dim'),
('05','laser','Laser cutting QC-1','Laser cutting of sheet-metal parts','QC-1 Laser cut dimension & edge check','Ramesh Walia','Ajay',[
 ('Part dimensions','As per DXF, within tolerance','Vernier – see "Measurements"'),
 ('Hole diameters and positions','As per DXF','Vernier / pin gauge'),
 ('Edge quality','No burr, dross or rough edges','Visual / touch'),
 ('Heat marks / discoloration','Minimal, no warping','Visual'),
 ('Part count','Matches nest / BOM quantity','Count'),
 ('Part identification','Part no. marked / tagged','Visual'),
 ('Flatness after cutting','No distortion','Straight edge')],'dim'),
('06','bend','Bending QC-2','Press brake bending as per bending drawing','QC-2 Bend angle & dimension check','Ramesh Walia','Ajay',[
 ('Bend angles','As per bending drawing, ±0.5°','Angle gauge – see "Measurements"'),
 ('Flange lengths','As per bending drawing','Vernier'),
 ('Inside bend radius','As per drawing','Radius gauge'),
 ('Bend sequence followed','As per bending drawing','Process check'),
 ('Overall dimensions','As per drawing','Measuring tape'),
 ('Cracks at bends','None','Visual'),
 ('Die / tool marks','No deep scratches or dents','Visual'),
 ('Squareness','Corners square','Try square')],'dim'),
('07','fab','Fabrication QC-3','Fabrication of enclosure & door','QC-3 Weld & fit-up check','Sanju','Ajay',[
 ('Weld size, length and pitch','As per fabrication drawing','Weld gauge'),
 ('Weld defects','No porosity, undercut, cracks, excess spatter','Visual'),
 ('Fit-up gaps','Within drawing limits','Feeler gauge'),
 ('Body squareness (diagonals)','Diagonal difference within limit','Tape – see "Measurements"'),
 ('Door squareness (diagonals)','Diagonal difference within limit','Tape – see "Measurements"'),
 ('Door-to-frame gap','Uniform all round','Feeler gauge'),
 ('Panel flatness / distortion','No visible distortion','Straight edge'),
 ('Hinge alignment','Door swings freely, no sag','Function check')],'dim'),
('08','lock','Locking mechanism QC-4','Fit locking mechanism on door & enclosure','QC-4 Trial run: mechanism function test','Design lead','Ajay',[
 ('Bolt throw length','As per drawing','Vernier'),
 ('Bolt engagement in frame','Full engagement, no fouling','Visual / function'),
 ('Locking / unlocking','Smooth, no jamming','Function test'),
 ('Handle / knob operation','Smooth, returns correctly','Function test'),
 ('Electronic lock','Code, override key and battery work','Function test'),
 ('Manual lock','Works with all keys','Function test'),
 ('Cycle test','50 open / close cycles without fault','Count'),
 ('Relocker (if fitted)','Activates as designed','Function test')],None),
('09','grind','Grinding buffing QC-5','Grinding, buffing & sanding','QC-5 Surface finish check','Ramesh Walia','Ajay',[
 ('Weld joints','Ground flush and smooth','Visual / touch'),
 ('Sharp edges and burrs','None','Touch'),
 ('Surface finish','Uniform, ready for coating','Visual'),
 ('Grinding marks / deep scratches','None visible','Visual'),
 ('Dents','None','Visual / straight edge'),
 ('Corners','Smooth radius, no sharp points','Visual / touch')],None),
('10','fixture','Fixture for infill QC-6','Fixture preparation for infill (fire safes)','QC-6 Fixture alignment check','Sanju','Ajay',[
 ('Fixture alignment','Body / door aligned in fixture','Try square'),
 ('Clamping','All clamps tight and secure','Visual'),
 ('Squareness in fixture','Diagonal difference within limit','Measuring tape'),
 ('Openings sealed','No leakage points for infill','Visual'),
 ('Fill and vent holes','Clear and accessible','Visual')],None),
('11','infill','Infill QC-7','Infill: aggregate mixture (fire safes)','QC-7 Mix ratio & fill level check','Honey','Ajay',[
 ('Mix ratio','As per material infill sheet','Weighing – see "Mix ratio"'),
 ('Mixing time / consistency','Uniform, no lumps','Visual'),
 ('Fill level','Cavity completely filled','Visual / tap test'),
 ('Voids','None found on tap test','Tap test'),
 ('Leakage','No leakage from joints','Visual'),
 ('Batch time recorded','Start and end time noted','Record')],'mix'),
('12','cure','Curing QC-8','Curing in sunlight, 7–8 days (fire safes)','QC-8 Curing hardness check','Honey','Ajay',[
 ('Curing period','7–8 days completed','See "Curing record"'),
 ('Hardness','Hard, cannot be scratched with fingernail','Scratch test'),
 ('Dryness','No moisture or damp patches','Visual / touch'),
 ('Cracks / shrinkage','None','Visual'),
 ('Weight after curing (kg)','Recorded','Weighing scale')],'cure'),
('13','rebuff','Buffing door fitting QC-9','Buffing: remove rust & dirt (fire safes)','QC-9 Door fitting check','Ramesh Walia','Ajay',[
 ('Rust removed','No rust spots','Visual'),
 ('Dirt / infill residue removed','Clean surface','Visual'),
 ('Door gap','Uniform all round','Feeler gauge'),
 ('Door alignment','No sag, flush with frame','Visual / straight edge'),
 ('Door closing','Smooth, no rubbing','Function check'),
 ('Lock engagement after infill','Bolts engage fully','Function check'),
 ('Hinge play','No play','Function check')],None),
('14A','paint','Powder coating QC-10 (standard)','Powder coating (standard safes)','QC-10 Paint coverage & coat thickness check','Padam','Ajay',[
 ('Pre-treatment','Degreasing and phosphating done','Process check'),
 ('Coating thickness (DFT)','As per spec (µm)','DFT meter – see "DFT readings"'),
 ('Colour shade','Matches approved shade','Visual vs panel'),
 ('Gloss','As per spec','Visual / gloss meter'),
 ('Adhesion','Cross-hatch test passes','Cross-hatch tape test'),
 ('Coverage','No bare spots, corners covered','Visual'),
 ('Finish defects','No orange peel, runs, pinholes','Visual'),
 ('Oven curing','Temperature and time as per spec','Oven record')],'dft'),
('14B','paint','Fire-rated paint QC-10 (fire)','Fire-rated water-based liquid paint, 3–4 coats (fire safes)','QC-10 Paint coverage & coat thickness check','Padam','Ajay',[
 ('Number of coats','3 to 4 coats applied','Record'),
 ('Drying between coats','As per paint maker','Record'),
 ('Total coating thickness (DFT)','As per spec (µm)','DFT meter – see "DFT readings"'),
 ('Colour shade','Matches approved shade','Visual vs panel'),
 ('Coverage','No bare spots, corners covered','Visual'),
 ('Finish defects','No runs, sags, blisters','Visual'),
 ('Adhesion','Cross-hatch test passes','Cross-hatch tape test')],'dft'),
('15','pcure','Paint curing (fire)','Paint curing, 2 days (fire safes)','Paint cure check','Padam','Ajay',[
 ('Curing period','2 days completed','Record'),
 ('Tack-free','No tackiness on touch','Touch'),
 ('Hardness','Pencil hardness as per spec','Pencil test'),
 ('Blistering / wrinkling','None','Visual')],None),
('16','assy','Final assembly PDI QC-11','Final assembly: electronic kit + mechanism','QC-11 PDI full quality check + quality report','Honey','Ajay',[
 ('Assembly as per document','All parts fitted as per assembly document / BOM','Document check'),
 ('External dimensions','As per tech spec','Measuring tape'),
 ('Finish and appearance','No scratches, dents, colour mismatch','Visual'),
 ('Electronic lock','Code change, open, override key, low battery, alarm','Function test'),
 ('Manual lock','Works with all keys','Function test'),
 ('Door operation','Opens / closes smoothly, bolts engage','Function test'),
 ('Shelves / trays / accessories','All fitted as per BOM','Visual'),
 ('Labels and serial number','Correct and fixed','Visual'),
 ('Key set count','Complete','Count'),
 ('User manual','Included','Visual'),
 ('Product weight (kg)','Within tolerance of target','Weighing scale'),
 ('Quality report','PDI report prepared and uploaded','App')],None),
('17','pack','Initial packing QC-12','Initial packing: thermocol + corrugated box','QC-12 Packing check','Honey','Ajay',[
 ('Product clean before packing','No dust or fingerprints','Visual'),
 ('EPE foam / thermocol','Placed as per packaging design','Visual'),
 ('Poly zip pouch','Manual, keys, accessories inside','Visual'),
 ('Corrugated box','As per box design, no damage','Visual'),
 ('Box labels / barcode','Correct model and serial no.','Visual'),
 ('Box sealing','Taped properly','Visual')],None),
('18','wood','Wooden packing dispatch QC-13','Wooden packaging, ready for dispatch','QC-13 Final packing & dispatch check','Honey','Ajay',[
 ('Ply wooden box (if required)','As per design, sturdy','Visual'),
 ('Strapping','Secure','Visual'),
 ('Handling marks','Fragile, this side up, model, weight','Visual'),
 ('Dispatch documents','Invoice, packing list, test report','Document'),
 ('Final count','Matches dispatch order','Count')],None),
('19','launch','Market pre-launch','Market pre-launch','Launch readiness approval','Ganesh','Manish Sharma',[
 ('Product images','Final images approved and uploaded','Data Center'),
 ('Leaflets','Approved and uploaded','Data Center'),
 ('Operational video','Approved and uploaded','Data Center'),
 ('Lifestyle video','Approved and uploaded','Data Center'),
 ('Launch date sheet','Launch date agreed and uploaded','Data Center'),
 ('Price list / MRP','Approved','Document'),
 ('Sales team briefing','Done','Record')],None),
('20','close','Design release closure','Design release & closure','NPD head sign-off','Design lead','Manish Sharma',[
 ('Final drawings released','Latest revision in Data Center','Data Center'),
 ('Engineering and manufacturing BOM released','Latest revision in Data Center','Data Center'),
 ('All QC reports filed','Every stage report uploaded','Data Center'),
 ('Costing sheet','Approved','Data Center'),
 ('Packaging designs','Released','Data Center'),
 ('Open points / lessons learned','Recorded','Record')],None),
('21','cert','Regulatory certification','Regulatory compliance & certification (optional stage)','Certification compliance review','Design lead','Manish Sharma',[
 ('Target standards finalised','E.g. IS 550, UL 72, EN 1143-1, EN 15659 – see "Certifications"','Document review'),
 ('Testing agency selected','BIS / UL / VdS / ECB·S / LPCB etc.','Document review'),
 ('Application submitted','Application no. recorded','Document'),
 ('Technical file prepared','Drawings, BOMs, material and infill specs, test data','Data Center'),
 ('Test samples prepared','Made as per released drawings, serial nos. recorded','Visual / record'),
 ('Factory inspection (if required)','Completed, observations closed','Audit report'),
 ('Test result','Passed all clauses of the standard','Test report'),
 ('Certificate received','Certificate no. and validity recorded','Certificate'),
 ('Marking / labelling','Certification mark and label as per agency rules','Visual'),
 ('Renewal / surveillance date','Entered in calendar','Record')],'cert')]

DIMS={'mat':['Sheet thickness – sheet 1 (mm)','Sheet thickness – sheet 2 (mm)','Sheet thickness – sheet 3 (mm)','Sheet length (mm)','Sheet width (mm)'],
 'laser':['Overall length (mm)','Overall width (mm)','Hole diameter (mm)','Hole pitch (mm)','Cut-out size (mm)'],
 'bend':['Bend angle 1 (°)','Bend angle 2 (°)','Flange length 1 (mm)','Flange length 2 (mm)','Overall height after bending (mm)'],
 'fab':['Body diagonal 1 (mm)','Body diagonal 2 (mm)','Door diagonal 1 (mm)','Door diagonal 2 (mm)','Door gap – hinge side (mm)','Door gap – lock side (mm)']}

def box(ws,r1,c1,r2,c2):
    for r in range(r1,r2+1):
        for c in range(c1,c2+1):ws.cell(r,c).border=B
def put(ws,r,c,v,**k):
    cl=ws.cell(r,c,v);cl.font=font(**{x:k[x] for x in k if x in('bold','color','size','italic')});cl.alignment=W(horizontal=k.get('h','left'));
    if k.get('fill'):cl.fill=k['fill']
    return cl
def title(ws,text,sub_t,ncol):
    ws.merge_cells(start_row=1,start_column=1,end_row=1,end_column=ncol);c=put(ws,1,1,text,bold=True,size=14,color='FFFFFF',fill=hdr);ws.row_dimensions[1].height=28
    for i in range(2,ncol+1):ws.cell(1,i).fill=hdr
    ws.merge_cells(start_row=2,start_column=1,end_row=2,end_column=ncol);put(ws,2,1,sub_t,size=9,color='4F5961')
def table_head(ws,r,heads):
    for i,h in enumerate(heads,1):put(ws,r,i,h,bold=True,color='FFFFFF',fill=PatternFill('solid',fgColor='3D444B'),h='center')
    ws.row_dimensions[r].height=30
def setup(ws,land=False):
    ws.page_setup.paperSize=ws.PAPERSIZE_A4;ws.page_setup.orientation='landscape' if land else 'portrait'
    ws.page_setup.fitToWidth=1;ws.page_setup.fitToHeight=0;ws.sheet_properties.pageSetUpPr.fitToPage=True
    ws.print_options.horizontalCentered=True;ws.page_margins.left=ws.page_margins.right=0.4;ws.sheet_view.showGridLines=False

def build(no,sid,ftitle,sname,gate,doneby,chk,points,kind):
    wb=Workbook();ws=wb.active;ws.title='Inspection report'
    for col,w in zip('ABCDEFG',[6,34,30,20,18,12,28]):ws.column_dimensions[col].width=w
    title(ws,'OZONE CORP PVT LTD · QUALITY INSPECTION REPORT','Stage '+no+' · '+sname+' · Gate: '+gate,7)
    dvR=DataValidation(type='list',formula1='"OK,Not OK,NA"',allow_blank=True,showErrorMessage=True,errorTitle='Result',error='Choose OK, Not OK or NA');ws.add_data_validation(dvR)
    dvT=DataValidation(type='list',formula1='"Fire resistant safe,Standard safe"',allow_blank=True);ws.add_data_validation(dvT)
    dvD=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date, e.g. 15-12-2026');ws.add_data_validation(dvD)
    # legend
    r=3;ws.merge_cells('A3:G3');put(ws,3,1,'How to fill: type only in the YELLOW cells. Choose Result from the dropdown (OK / Not OK / NA). The summary and overall result fill in by themselves. When done: save this file and upload it in the app’s QC step for this stage (Excel, or a PDF of the entire workbook).',size=9,italic=True);ws.row_dimensions[3].height=36
    ws.cell(3,1).fill=PatternFill('solid',fgColor='FFF8E1')
    # header fields
    fields=[('Project name',''),('Project no.',''),('Design no. / drawing rev',''),('Product type',''),('Report no.','QIR-'+no+'-'),('Inspection date',None),('Work done by',doneby),('Inspected by',chk)]
    r=5
    for i,(lab,val) in enumerate(fields):
        rr=r+i//2;cl=1 if i%2==0 else 4
        if cl==1:
            put(ws,rr,1,lab,bold=True,fill=sub);ws.merge_cells(start_row=rr,start_column=1,end_row=rr,end_column=2);ws.merge_cells(start_row=rr,start_column=3,end_row=rr,end_column=3)
            c=put(ws,rr,3,val,fill=inp)
        else:
            put(ws,rr,4,lab,bold=True,fill=sub);ws.merge_cells(start_row=rr,start_column=5,end_row=rr,end_column=7);c=put(ws,rr,5,val,fill=inp)
        if lab=='Product type':dvT.add(c.coordinate)
        if lab=='Inspection date':dvD.add(c.coordinate);c.number_format='DD-MMM-YYYY'
        ws.row_dimensions[rr].height=20
    box(ws,5,1,8,7)
    # checklist
    r=10;put(ws,r,1,'A. Checklist',bold=True,size=11).alignment=Alignment(wrap_text=False,vertical='center');r+=1
    table_head(ws,r,['S.No','Check point','Requirement / specification','Method / instrument','Observed value','Result','Remarks']);h0=r+1
    put(ws,h0,1,'e.g.',italic=True,color='7A848C',h='center');put(ws,h0,2,'Example row – shows the format, not counted',italic=True,color='7A848C');ex=('As per drawing ±0.2 mm','Vernier','1.98 mm','Within tolerance') if sid in ('mat','laser','bend','fab','lock','assy') else ('As per requirement','Visual / document','Done as required','Checked, no issues');put(ws,h0,3,ex[0],italic=True,color='7A848C');put(ws,h0,4,ex[1],italic=True,color='7A848C');put(ws,h0,5,ex[2],italic=True,color='7A848C');put(ws,h0,6,'OK',italic=True,color='7A848C',h='center');put(ws,h0,7,ex[3],italic=True,color='7A848C')
    first=h0+1
    for i,(pt,req,meth) in enumerate(points):
        rr=first+i;put(ws,rr,1,i+1,h='center');put(ws,rr,2,pt);put(ws,rr,3,req);put(ws,rr,4,meth)
        for c in (5,6,7):put(ws,rr,c,None,fill=inp,h='center' if c==6 else 'left')
        dvR.add('F%d'%rr);ws.row_dimensions[rr].height=30
    # 3 spare rows
    for j in range(3):
        rr=first+len(points)+j;put(ws,rr,1,len(points)+j+1,h='center')
        for c in (2,3,4,5,6,7):put(ws,rr,c,None,fill=inp)
        dvR.add('F%d'%rr);ws.row_dimensions[rr].height=22
    last=first+len(points)+2;box(ws,h0-1,1,last,7)
    rng='F%d:F%d'%(first,last)
    ws.conditional_formatting.add(rng,CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
    ws.conditional_formatting.add(rng,CellIsRule(operator='equal',formula=['"OK"'],font=Font(name=F,bold=True,color='0A7D32')))
    # extra sheet
    xr=None
    if kind:xr=extra(wb,kind,sid,no,sname,dvlist=True)
    # summary
    r=last+2;put(ws,r,1,'B. Summary',bold=True,size=11).alignment=Alignment(wrap_text=False,vertical='center');r+=1
    ok='COUNTIF(%s,"OK")'%rng;nok='COUNTIF(%s,"Not OK")'%rng;na='COUNTIF(%s,"NA")'%rng
    if xr:ok+='+COUNTIF(%s,"OK")'%xr;nok+='+COUNTIF(%s,"Not OK")'%xr
    rows=[('Checks OK','='+ok),('Checks Not OK','='+nok),('Not applicable','='+na),('Checklist points not yet checked','=SUMPRODUCT((B%d:B%d<>"")*(F%d:F%d=""))'%(first,last,first,last))]
    for i,(lab,fm) in enumerate(rows):
        rr=r+i;put(ws,rr,1,lab,bold=True,fill=sub);ws.merge_cells(start_row=rr,start_column=1,end_row=rr,end_column=2);c=put(ws,rr,3,fm,h='center');c.number_format='0'
    sr=r;rr=r+len(rows)
    put(ws,rr,1,'OVERALL RESULT',bold=True,color='FFFFFF',fill=hdr);ws.cell(rr,2).fill=hdr;ws.merge_cells(start_row=rr,start_column=1,end_row=rr,end_column=2)
    c=put(ws,rr,3,'=IF(C%d>0,"NOT OK – REJECT",IF(C%d>0,"INCOMPLETE",IF(C%d=0,"INCOMPLETE","OK – PASS")))'%(sr+1,sr+3,sr),bold=True,size=12,h='center')
    ws.conditional_formatting.add('C%d'%rr,CellIsRule(operator='equal',formula=['"NOT OK – REJECT"'],fill=PatternFill('solid',fgColor=RED),font=Font(name=F,bold=True,color='FFFFFF')))
    ws.conditional_formatting.add('C%d'%rr,CellIsRule(operator='equal',formula=['"OK – PASS"'],fill=PatternFill('solid',fgColor='0A7D32'),font=Font(name=F,bold=True,color='FFFFFF')))
    box(ws,sr,1,rr,3);ws.row_dimensions[rr].height=24
    # defects
    r=rr+2;put(ws,r,1,'C. Defects found and action taken (if Not OK)',bold=True,size=11).alignment=Alignment(wrap_text=False,vertical='center');r+=1
    table_head(ws,r,['S.No','Defect / observation','Action / rework required','Responsible','Target date','Closed?','Remarks'])
    dvY=DataValidation(type='list',formula1='"Yes,No"',allow_blank=True);ws.add_data_validation(dvY)
    for j in range(4):
        rr=r+1+j;put(ws,rr,1,j+1,h='center')
        for c in range(2,8):put(ws,rr,c,None,fill=inp)
        dvD.add('E%d'%rr);ws.cell(rr,5).number_format='DD-MMM-YYYY';dvY.add('F%d'%rr);ws.row_dimensions[rr].height=22
    box(ws,r,1,r+4,7)
    # sign-off
    r=r+6;put(ws,r,1,'D. Sign-off',bold=True,size=11).alignment=Alignment(wrap_text=False,vertical='center');r+=1
    for i,(lab,nm) in enumerate([('Work done by',doneby),('Inspected by',chk),('Approved by','Manish Sharma')]):
        rr=r+i;put(ws,rr,1,lab,bold=True,fill=sub);ws.merge_cells(start_row=rr,start_column=1,end_row=rr,end_column=2);put(ws,rr,3,nm,fill=inp);put(ws,rr,4,'Date',bold=True,fill=sub);c=put(ws,rr,5,None,fill=inp);c.number_format='DD-MMM-YYYY';dvD.add(c.coordinate);put(ws,rr,6,'Sign',bold=True,fill=sub);put(ws,rr,7,None,fill=inp);ws.row_dimensions[rr].height=26
    box(ws,r,1,r+2,7)
    put(ws,r+4,1,'Ozone Corp Pvt Ltd · NPD stage-gate · Upload in the app QC step "'+gate+'".',size=8,color='7A848C');ws.merge_cells(start_row=r+4,start_column=1,end_row=r+4,end_column=7)
    setup(ws);ws.freeze_panes=None
    ws.print_title_rows='1:2'
    fn=os.path.join(OUT,'%s %s.xlsx'%(no,ftitle));wb.save(fn);return fn

def extra(wb,kind,sid,no,sname,dvlist):
    dvR=DataValidation(type='list',formula1='"OK,Not OK,NA"',allow_blank=True)
    if kind=='dim' or kind=='dft':
        ws=wb.create_sheet('Measurements' if kind=='dim' else 'DFT readings');ws.add_data_validation(dvR)
        if kind=='dim':
            heads=['S.No','Dimension / feature','Nominal','Tol + ','Tol −','Reading 1','Reading 2','Reading 3','Min','Max','Result','Remarks'];widths=[6,32,11,9,9,11,11,11,10,10,11,24]
        else:
            heads=['S.No','Location on product','Spec min (µm)','Spec max (µm)','Reading 1','Reading 2','Reading 3','Min','Average','Result','Remarks'];widths=[6,30,12,12,11,11,11,10,10,11,24]
        n=len(heads)
        for i,w in enumerate(widths):ws.column_dimensions[chr(65+i)].width=w
        title(ws,'MEASUREMENTS · Stage '+no+' · '+sname,'Type in YELLOW cells only. Min, Max/Average and Result calculate automatically. Result is OK when every reading is within the limits.',n)
        table_head(ws,4,heads)
        ex=5;g=dict(italic=True,color='7A848C')
        if kind=='dim':
            for c,v in enumerate(['e.g.','Example: hole diameter (mm)',10,0.2,0.2,10.05,9.98,10.1,9.98,10.1,'OK','Example – not counted'],1):put(ws,ex,c,v,h='center' if c!=2 and c!=12 else 'left',**g)
        else:
            for c,v in enumerate(['e.g.','Example: door front (µm)',60,90,72,75,70,70,72.3,'OK','Example – not counted'],1):put(ws,ex,c,v,h='center' if c not in(2,11) else 'left',**g)
        names=DIMS.get(sid,[]) if kind=='dim' else ['Door – front','Door – inside','Body – top','Body – left side','Body – right side','Body – back','Corners / edges']
        f0=6;N=15
        for j in range(N):
            r=f0+j;put(ws,r,1,j+1,h='center');put(ws,r,2,names[j] if j<len(names) else None,fill=inp)
            if kind=='dim':
                for c in range(3,9):put(ws,r,c,None,fill=inp,h='center').number_format='0.00'
                put(ws,r,9,'=IF(COUNT(F%d:H%d)=0,"",MIN(F%d:H%d))'%(r,r,r,r),h='center').number_format='0.00'
                put(ws,r,10,'=IF(COUNT(F%d:H%d)=0,"",MAX(F%d:H%d))'%(r,r,r,r),h='center').number_format='0.00'
                put(ws,r,11,'=IF(OR(COUNT(F%d:H%d)=0,C%d=""),"",IF(AND(J%d<=C%d+D%d,I%d>=C%d-E%d),"OK","Not OK"))'%(r,r,r,r,r,r,r,r,r),h='center',bold=True)
                put(ws,r,12,None,fill=inp);res='K'
            else:
                for c in range(3,8):put(ws,r,c,None,fill=inp,h='center').number_format='0'
                put(ws,r,8,'=IF(COUNT(E%d:G%d)=0,"",MIN(E%d:G%d))'%(r,r,r,r),h='center').number_format='0'
                put(ws,r,9,'=IF(COUNT(E%d:G%d)=0,"",AVERAGE(E%d:G%d))'%(r,r,r,r),h='center').number_format='0.0'
                put(ws,r,10,'=IF(OR(COUNT(E%d:G%d)=0,C%d=""),"",IF(AND(H%d>=C%d,OR(D%d="",MAX(E%d:G%d)<=D%d)),"OK","Not OK"))'%(r,r,r,r,r,r,r,r,r),h='center',bold=True)
                put(ws,r,11,None,fill=inp);res='J'
        box(ws,4,1,f0+N-1,n);setup(ws,True)
        rng='%s%d:%s%d'%(res,f0,res,f0+N-1)
        ws.conditional_formatting.add(rng,CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
        ws.conditional_formatting.add(rng,CellIsRule(operator='equal',formula=['"OK"'],font=Font(name=F,bold=True,color='0A7D32')))
        return "'%s'!%s"%(ws.title,rng)
    if kind=='mix':
        ws=wb.create_sheet('Mix ratio');ws.add_data_validation(dvR)
        for i,w in enumerate([6,30,16,16,14,14,12,24]):ws.column_dimensions[chr(65+i)].width=w
        title(ws,'INFILL MIX RATIO · Stage '+no,'Enter specified quantities from the material infill sheet and the actual weighed quantities. Deviation and Result calculate automatically.',8)
        table_head(ws,4,['S.No','Ingredient','Specified (kg)','Actual (kg)','Deviation','Allowed ± %','Result','Remarks'])
        g=dict(italic=True,color='7A848C')
        for c,v in enumerate(['e.g.','Example: sand',50,51,0.02,0.05,'OK','Example – not counted'],1):
            cl=put(ws,5,c,v,h='center' if c not in(2,8) else 'left',**g)
            if c in(5,6):cl.number_format='0.0%'
        ings=['OPC / PPC cement','Kesgurher powder','Fluoro protein','Sand','Water','']
        for j,ing in enumerate(ings):
            r=6+j;put(ws,r,1,j+1,h='center');put(ws,r,2,ing or None,fill=inp)
            for c in (3,4):put(ws,r,c,None,fill=inp,h='center').number_format='0.00'
            put(ws,r,5,'=IF(OR(C%d="",D%d="",C%d=0),"",(D%d-C%d)/C%d)'%(r,r,r,r,r,r),h='center').number_format='0.0%'
            c=put(ws,r,6,0.05,fill=inp,h='center',color='0000FF');c.number_format='0%'
            put(ws,r,7,'=IF(E%d="","",IF(ABS(E%d)<=F%d,"OK","Not OK"))'%(r,r,r),h='center',bold=True);put(ws,r,8,None,fill=inp)
        put(ws,13,2,'Allowed ±% is a default of 5%. Change it to the value in your material infill sheet.',size=8,italic=True,color='4F5961');ws.merge_cells('B13:H13')
        r=15
        for i,lab in enumerate(['Batch start time','Batch end time','Fill hole count']):
            put(ws,r+i,2,lab,bold=True,fill=sub);put(ws,r+i,3,None,fill=inp)
        box(ws,4,1,11,8);box(ws,15,2,17,3);setup(ws,True)
        rng='G6:G11'
        ws.conditional_formatting.add(rng,CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
        return "'Mix ratio'!"+rng
    if kind=='cure':
        ws=wb.create_sheet('Curing record');ws.add_data_validation(dvR)
        for i,w in enumerate([6,26,18,18,14,12,28]):ws.column_dimensions[chr(65+i)].width=w
        title(ws,'CURING RECORD · Stage '+no,'Enter curing start and end dates for each safe. Days and Result calculate automatically (OK at 7 days or more).',7)
        table_head(ws,4,['S.No','Safe / serial no.','Curing start date','Curing end date','Days','Result','Remarks (weather etc.)'])
        g=dict(italic=True,color='7A848C')
        put(ws,5,1,'e.g.',h='center',**g);put(ws,5,2,'Example: FS-0001',**g);put(ws,5,3,'01-Dec-2026',h='center',**g);put(ws,5,4,'09-Dec-2026',h='center',**g);put(ws,5,5,8,h='center',**g);put(ws,5,6,'OK',h='center',**g);put(ws,5,7,'Example – not counted',**g)
        put(ws,15,2,'Minimum curing days',bold=True,fill=sub);c=put(ws,15,3,7,fill=inp,color='0000FF',h='center')
        dvD=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True);ws.add_data_validation(dvD)
        for j in range(8):
            r=6+j;put(ws,r,1,j+1,h='center');put(ws,r,2,None,fill=inp)
            for c in (3,4):cl=put(ws,r,c,None,fill=inp,h='center');cl.number_format='DD-MMM-YYYY';dvD.add(cl.coordinate)
            put(ws,r,5,'=IF(OR(C%d="",D%d=""),"",D%d-C%d)'%(r,r,r,r),h='center').number_format='0'
            put(ws,r,6,'=IF(E%d="","",IF(E%d>=$C$15,"OK","Not OK"))'%(r,r),h='center',bold=True);put(ws,r,7,None,fill=inp)
        box(ws,4,1,13,7);box(ws,15,2,15,3);setup(ws,True)
        ws.conditional_formatting.add('F6:F13',CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
        return "'Curing record'!F6:F13"
    if kind=='cert':
        ws=wb.create_sheet('Certifications');ws.add_data_validation(dvR)
        dvSt=DataValidation(type='list',formula1='"Planned,Applied,Sample sent,Under test,Certified,Failed,Expired"',allow_blank=True);ws.add_data_validation(dvSt)
        dvA=DataValidation(type='list',formula1='"BIS (India),UL (USA),VdS (Germany),ECB-S (Germany),CNPP (France),LPCB (UK),RISE (Sweden),Istituto Giordano (Italy),Gryfit (Poland),SABS (South Africa),GOST-R (Russia),JIS (Japan),CCC (China),Other"',allow_blank=True,showErrorMessage=False);ws.add_data_validation(dvA)
        dvD2=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True);ws.add_data_validation(dvD2)
        heads=['S.No','Standard','Agency','Grade / class','Application no.','Sample sent','Test date','Status','Certificate no.','Valid until','Result','Remarks']
        for i,w in enumerate([6,18,20,13,15,12,12,13,16,12,10,24]):ws.column_dimensions[chr(65+i)].width=w
        title(ws,'CERTIFICATIONS · Stage '+no,'One row per standard. Pick the agency and status from the dropdowns. Result: OK when certified, Not OK when failed, NA if dropped.',12)
        table_head(ws,4,heads);g=dict(italic=True,color='7A848C')
        for c,v in enumerate(['e.g.','IS 550','BIS (India)','Class B','APP-1234','01-Dec-2026','10-Dec-2026','Certified','CM/L-0000000','09-Dec-2029','OK','Example – not counted'],1):put(ws,5,c,v,h='center' if c not in(2,3,12) else 'left',**g)
        pre=['IS 550','UL 72','EN 1143-1','EN 15659','UL 687']
        for j in range(12):
            r=6+j;put(ws,r,1,j+1,h='center')
            for c in range(2,11):
                cl=put(ws,r,c,pre[j] if (c==2 and j<len(pre)) else None,fill=inp,h='center' if c>=4 else 'left')
                if c in(6,7,10):cl.number_format='DD-MMM-YYYY';dvD2.add(cl.coordinate)
            dvA.add('C%d'%r);dvSt.add('H%d'%r);dvR.add('K%d'%r)
            put(ws,r,11,None,fill=inp,h='center',bold=True);put(ws,r,12,None,fill=inp)
        put(ws,19,2,'Pre-filled standards are suggestions – delete any row you do not need.',italic=True,size=9).alignment=Alignment(wrap_text=False)
        box(ws,4,1,17,12);setup(ws,True)
        ws.conditional_formatting.add('K6:K17',CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
        ws.conditional_formatting.add('H6:H17',CellIsRule(operator='equal',formula=['"Failed"'],font=Font(name=F,bold=True,color=RED)))
        ws.conditional_formatting.add('H6:H17',CellIsRule(operator='equal',formula=['"Expired"'],font=Font(name=F,bold=True,color=RED)))
        return "'Certifications'!K6:K17"
    if kind=='bop':
        ws=wb.create_sheet('BOP parts');ws.add_data_validation(dvR)
        dvS=DataValidation(type='list',formula1='"Purchase,Tool room,Import"',allow_blank=True);ws.add_data_validation(dvS)
        heads=['S.No','Part no. / name','Department','Supplier','Drawing rev','Qty received','Qty inspected','Visual','Dimension','Function','Result','Remarks']
        for i,w in enumerate([6,28,13,20,10,10,10,10,11,10,12,24]):ws.column_dimensions[chr(65+i)].width=w
        title(ws,'BOP PARTS INSPECTION · Stage '+no,'One row per part. Choose OK / Not OK / NA for Visual, Dimension and Function; Result is OK only when none is Not OK.',12)
        table_head(ws,4,heads);g=dict(italic=True,color='7A848C')
        for c,v in enumerate(['e.g.','Example: Hinge pin 12 mm','Purchase','ABC Engg.','A',100,10,'OK','OK','NA','OK','Example – not counted'],1):put(ws,5,c,v,h='center' if c not in(2,4,12) else 'left',**g)
        for j in range(20):
            r=6+j;put(ws,r,1,j+1,h='center')
            for c in range(2,11):put(ws,r,c,None,fill=inp,h='center' if c>=5 else 'left')
            dvS.add('C%d'%r);dvR.add('H%d:J%d'%(r,r))
            put(ws,r,11,'=IF(COUNTA(H%d:J%d)=0,"",IF(COUNTIF(H%d:J%d,"Not OK")>0,"Not OK","OK"))'%(r,r,r,r),h='center',bold=True);put(ws,r,12,None,fill=inp)
        box(ws,4,1,25,12);setup(ws,True)
        ws.conditional_formatting.add('K6:K25',CellIsRule(operator='equal',formula=['"Not OK"'],font=Font(name=F,bold=True,color=RED)))
        return "'BOP parts'!K6:K25"

files=[build(*s) for s in S]
print(len(files))
