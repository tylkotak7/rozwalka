import json,sys
sys.path.insert(0,'tools/i18n')
import en1,en2,en3,en4,en5,en6,en7,en8,en9,en10,en11,en12,en13,en14,en15
D={**en1.D,**en2.D,**en3.D,**en4.D,**en5.D,**en6.D,**en7.D,**en8.D,**en9.D,**en10.D,**en11.D,**en12.D,**en13.D,**en14.D,**en15.D}
D.update({"Ty ":"You ","KOD":"CODE","np. Dzik Zenek":"e.g. Boar Bob","Polski":"Polski","Auto (język urządzenia)":"Auto (device language)",
"Pauza i opcje":"Pause and options","Opcje gry":"Game options","Wróć do globusa":"Back to the globe"})
for k in list(D):
    if D[k]==k: del D[k]
js=open('tools/i18n/runtime.js').read().replace('__DICT__',json.dumps(D,ensure_ascii=False,separators=(',',':')))
open('i18n.js','w').write(js)
print(len(D))
