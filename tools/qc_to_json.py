# Convert generated QC workbooks into compact JSON layouts the app rebuilds into .xlsx with ExcelJS
import json,sys,os
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
def col(c):
    if c is None:return None
    v=c.rgb if c.type=='rgb' else None
    if not isinstance(v,str):return None
    return v[-6:] if v!='00000000' else None
def conv(path):
    wb=load_workbook(path);styles=[];sk={};out=[]
    def sid(c):
        f=c.font;st={}
        if f:
            st['f']=[f.name,f.sz,1 if f.b else 0,1 if f.i else 0,col(f.color)]
        if c.fill and c.fill.fill_type=='solid':st['bg']=col(c.fill.fgColor)
        a=c.alignment
        if a and (a.horizontal or a.vertical or a.wrap_text):st['a']=[a.horizontal,a.vertical,1 if a.wrap_text else 0]
        b=c.border
        if b and b.left and b.left.style:st['b']=[b.left.style,col(b.left.color)]
        if c.number_format and c.number_format!='General':st['n']=c.number_format
        k=json.dumps(st,sort_keys=True)
        if k not in sk:sk[k]=len(styles);styles.append(st)
        return sk[k]
    for ws in wb.worksheets:
        sh={'name':ws.title,'cols':{k:round(v.width,2) for k,v in ws.column_dimensions.items() if v.width},
            'rows':{r:v.height for r,v in ws.row_dimensions.items() if v.height},'merges':[str(m) for m in ws.merged_cells.ranges],'cells':[]}
        for row in ws.iter_rows():
            for c in row:
                if c.__class__.__name__=='MergedCell':
                    if c.has_style:sh['cells'].append([c.coordinate,None,sid(c)])
                    continue
                if c.value is None and not c.has_style:continue
                v=c.value
                if hasattr(v,'isoformat'):v=v.isoformat()
                sh['cells'].append([c.coordinate,v,sid(c)])
        sh['dv']=[{'t':d.type,'op':d.operator,'f1':d.formula1,'blank':bool(d.allow_blank),'err':d.error,'et':d.errorTitle,'show':bool(d.showErrorMessage),'ref':str(d.sqref)} for d in ws.data_validations.dataValidation if str(d.sqref)]
        cf=[]
        for rng in ws.conditional_formatting:
            for r in rng.rules:
                dx=r.dxf;st={}
                if dx and dx.font:st['font']=[1 if dx.font.b else 0,col(dx.font.color)]
                if dx and dx.fill:st['bg']=col(dx.fill.fgColor) or col(dx.fill.bgColor)
                cf.append({'ref':str(rng.sqref),'t':r.type,'op':r.operator,'f':list(r.formula or []),'s':st})
        sh['cf']=cf
        ps=ws.page_setup
        sh['page']={'land':ps.orientation=='landscape','titles':ws.print_title_rows,'grid':ws.sheet_view.showGridLines}
        out.append(sh)
    return {'styles':styles,'sheets':out}
src,dst=sys.argv[1],sys.argv[2]
d=conv(src);json.dump(d,open(dst,'w'),ensure_ascii=False,separators=(',',':'))
