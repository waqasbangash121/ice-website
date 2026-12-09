"""Read base packages and service contributions explicitly returned by the API."""
PRICED=["carpet_steam","external_windows","blinds","full_wall_washing","balcony_veranda","dishwasher","fridge"]
PROPERTIES=["apartment","house","townhouse","other"]
CONDITIONS=["well_maintained","standard"]
def normalize(defaults,patch):
 value={**defaults,**patch}
 if value["property_type"]=="studio":value["bedrooms"]="0";value["lounges"]="0"
 return value
def matrix_patches():
 return [{"bedrooms":str(b),"bathrooms":str(a),"property_type":p,"condition":c} for b in range(1,8) for a in range(1,6) for p in PROPERTIES for c in CONDITIONS]+[{"bedrooms":"0","bathrooms":str(a),"property_type":"studio","lounges":"0","condition":c} for a in range(1,6) for c in CONDITIONS]
def base_key(i):
 if i.get("property_type") not in PROPERTIES+["studio"] or i.get("condition") not in CONDITIONS or i.get("furnished")!="no" or i.get("kitchens")!="1":return None
 studio=i["property_type"]=="studio"
 if i.get("lounges")!=("0" if studio else "1"):return None
 if i.get("bedrooms") not in (["0"] if studio else [str(n) for n in range(1,8)]) or i.get("bathrooms") not in [str(n) for n in range(1,6)]:return None
 return "|".join(i[k] for k in ["bedrooms","bathrooms","property_type","condition"])
def observations(rows):
 bases={};labels={};quantities={}
 for row in rows:
  response=row["response"]
  if not response.get("success"):continue
  data=response["data"];key=base_key(row["input"]);lines=data.get("lines",[])
  base=[(n,line) for n,line in enumerate(lines) if line["label"].endswith("standard end-of-lease clean")]
  selected=row["input"].get("extras[]",[])
  if isinstance(selected,str):selected=[selected]
  priced_only=all(wire in PRICED for wire in selected)
  # For a standard base profile, an explicit tailored result with no base line
  # is a non-priced base classification, including in priced-only combinations.
  if key and (len(base)==1 or data.get("tailored") is True and priced_only):
   n,line=base[0] if base else (None,None)
   signature=(False,line["min_cents"],line["max_cents"]) if line else (True,None,None)
   if key in bases:assert bases[key]["signature"]==signature,"Base package changed within the captured version"
   else:bases[key]={"key":row["key"],"line":n,"signature":signature}
  selected=row["input"].get("extras[]",[])
  if isinstance(selected,str):selected=[selected]
  if len(selected)==1 and selected[0] in PRICED:
   extra=[line for line in lines if line.get("unit")]
   assert len(extra)==1,"A single priced service must expose one explicit unit line"
   wire=selected[0]
   if wire in labels:assert labels[wire]==extra[0]["label"]
   labels[wire]=extra[0]["label"]
 for row in rows:
  if not row["response"].get("success"):continue
  for index,line in enumerate(row["response"]["data"].get("lines",[])):
   wire=next((wire for wire,label in labels.items() if label==line["label"]),None)
   if wire is None:continue
   quantity=line["quantity"];assert isinstance(quantity,int) and 1<=quantity<=30
   assert int(row["input"]["quantity["+wire+"]"])==quantity
   assert isinstance(line["min_cents"],int) and isinstance(line["max_cents"],int)
   key=wire+"|"+str(quantity);signature=(line["min_cents"],line["max_cents"])
   if key in quantities:assert quantities[key]["signature"]==signature,"Service contribution changed within the captured version"
   else:quantities[key]={"key":row["key"],"line":index,"signature":signature}
 return bases,quantities
