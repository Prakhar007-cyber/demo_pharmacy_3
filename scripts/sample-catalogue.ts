/**
 * Real generic names, no real brands. Purchase prices are invented round figures.
 * Left out on purpose: narcotics, psychotropics and Schedule X medicines.
 *
 * rx | brands | form | generic | default pack | strength[@pack]:base price, ...
 */
export const CATALOGUE = `
n|3|iv fluid|Sodium chloride injection|500 ml bottle|0.9%:19, 0.9%@100 ml bottle:12.5, 0.9%@1000 ml bottle:38, 0.45%:22, 3%@100 ml bottle:31
n|3|iv fluid|Dextrose injection|500 ml bottle|5%:20.5, 10%:24, 25%@100 ml bottle:18, 50%@100 ml bottle:23
n|3|iv fluid|Compound sodium lactate injection|500 ml bottle|:23.5, @1000 ml bottle:44
n|2|iv fluid|Dextrose and sodium chloride injection|500 ml bottle|5% + 0.9%:22, 5% + 0.45%:23
y|2|iv fluid|Mannitol injection|100 ml bottle|20%:29, 20%@350 ml bottle:71
y|1|iv fluid|Human albumin|100 ml bottle|20%:4380, 5%:2650
y|1|iv fluid|Amino acids infusion|500 ml bottle|10%:412, 5%:288
y|1|iv fluid|Metronidazole infusion|100 ml bottle|500 mg:13.8
y|1|iv fluid|Ciprofloxacin infusion|100 ml bottle|200 mg:15.6
y|1|iv fluid|Levofloxacin infusion|100 ml bottle|500 mg:42
y|2|iv fluid|Paracetamol infusion|100 ml bottle|1 g:58
y|1|iv fluid|Fluconazole infusion|100 ml bottle|200 mg:54
y|1|iv fluid|Linezolid infusion|300 ml bottle|600 mg:122
y|3|injection|Ceftriaxone|1 vial|250 mg:16, 500 mg:25, 1 g:39
y|2|injection|Ceftriaxone and sulbactam|1 vial|1.5 g:78, 750 mg:49
y|2|injection|Cefotaxime|1 vial|250 mg:13, 1 g:28
y|2|injection|Cefoperazone and sulbactam|1 vial|1 g:96, 1.5 g:141, 2 g:178
y|1|injection|Cefuroxime|1 vial|750 mg:84, 1.5 g:146
y|1|injection|Ceftazidime|1 vial|1 g:112
y|1|injection|Cefepime|1 vial|1 g:104
y|3|injection|Piperacillin and tazobactam|1 vial|2.25 g:128, 4.5 g:214
y|2|injection|Meropenem|1 vial|500 mg:236, 1 g:418
y|1|injection|Imipenem and cilastatin|1 vial|500 mg + 500 mg:642
y|1|injection|Ertapenem|1 vial|1 g:1240
y|2|injection|Amikacin|1 vial|100 mg:11.5, 250 mg:19, 500 mg:32
y|1|injection|Gentamicin|1 vial|80 mg:6.4
y|2|injection|Vancomycin|1 vial|500 mg:188, 1 g:322
y|1|injection|Teicoplanin|1 vial|200 mg:512, 400 mg:896
y|1|injection|Colistimethate sodium|1 vial|1 MIU:398, 2 MIU:702
y|2|injection|Amoxicillin and clavulanic acid|1 vial|600 mg:71, 1.2 g:104
y|1|injection|Ampicillin|1 vial|500 mg:12.4
y|1|injection|Azithromycin|1 vial|500 mg:136
y|1|injection|Clindamycin|1 vial|300 mg:92, 600 mg:158
y|1|injection|Amphotericin B liposomal|1 vial|50 mg:2860
y|1|injection|Artesunate|1 vial|60 mg:118, 120 mg:204
y|1|injection|Acyclovir|1 vial|250 mg:148, 500 mg:262
y|2|injection|Pantoprazole|1 vial|40 mg:24
y|1|injection|Esomeprazole|1 vial|40 mg:46
y|2|injection|Ondansetron|5 x 2 ml ampoules|2 mg/ml:42, 2 mg/ml@5 x 4 ml ampoules:68
y|1|injection|Metoclopramide|10 x 2 ml ampoules|5 mg/ml:34
y|1|injection|Hyoscine butylbromide|5 x 1 ml ampoules|20 mg/ml:41
y|1|injection|Dicyclomine|5 x 2 ml ampoules|10 mg/ml:27
y|2|injection|Diclofenac sodium|5 x 3 ml ampoules|25 mg/ml:26
y|1|injection|Paracetamol|5 x 2 ml ampoules|150 mg/ml:29
y|1|injection|Ketorolac|5 x 1 ml ampoules|30 mg/ml:64
y|2|injection|Dexamethasone|1 vial|4 mg/ml:7.6
y|2|injection|Hydrocortisone|1 vial|100 mg:26, 200 mg:43
y|1|injection|Methylprednisolone|1 vial|40 mg:58, 125 mg:142, 500 mg:486, 1 g:812
y|2|injection|Furosemide|10 x 2 ml ampoules|10 mg/ml:33
y|1|injection|Torsemide|5 x 2 ml ampoules|10 mg/ml:71
y|2|injection|Heparin sodium|1 vial|1000 IU/ml:62, 5000 IU/ml:148
y|2|injection|Enoxaparin|1 syringe|20 mg:148, 40 mg:246, 60 mg:324, 80 mg:398
y|1|injection|Fondaparinux|1 syringe|2.5 mg:512
y|1|injection|Tranexamic acid|5 x 5 ml ampoules|100 mg/ml:186
y|1|injection|Vitamin K1|5 x 1 ml ampoules|10 mg/ml:78
y|1|injection|Atropine sulphate|10 x 1 ml ampoules|0.6 mg/ml:31
y|1|injection|Adrenaline|10 x 1 ml ampoules|1 mg/ml:74
y|2|injection|Noradrenaline|5 x 2 ml ampoules|2 mg/ml:168
y|1|injection|Dopamine|5 x 5 ml ampoules|40 mg/ml:92
y|1|injection|Dobutamine|1 vial|250 mg:86
y|1|injection|Vasopressin|1 ampoule|20 IU/ml:264
y|1|injection|Amiodarone|5 x 3 ml ampoules|50 mg/ml:196
y|1|injection|Adenosine|1 vial|3 mg/ml:112
y|1|injection|Labetalol|1 ampoule|5 mg/ml:128
y|1|injection|Nitroglycerin|5 x 5 ml ampoules|5 mg/ml:242
y|1|injection|Digoxin|5 x 2 ml ampoules|0.25 mg/ml:48
y|1|injection|Magnesium sulphate|10 x 2 ml ampoules|50%:46
y|1|injection|Calcium gluconate|5 x 10 ml ampoules|10%:44
y|1|injection|Sodium bicarbonate|5 x 10 ml ampoules|7.5%:52
y|1|injection|Potassium chloride|10 x 10 ml ampoules|15%:88
y|1|injection|Aminophylline|10 x 10 ml ampoules|25 mg/ml:82
y|1|injection|Levetiracetam|1 vial|500 mg:88
y|1|injection|Phenytoin sodium|5 x 2 ml ampoules|50 mg/ml:54
y|1|injection|Sodium valproate|1 vial|100 mg/ml:62
y|2|injection|Insulin human regular|1 vial|40 IU/ml:112, 100 IU/ml:268
y|1|injection|Insulin glargine|1 cartridge|100 IU/ml:436
y|1|injection|Insulin isophane|1 vial|40 IU/ml:118
y|1|injection|Lignocaine|1 vial|1%:19, 2%:22
y|1|injection|Bupivacaine|1 vial|0.25%:38, 0.5%:47
y|1|injection|Bupivacaine heavy|5 x 4 ml ampoules|0.5%:96
y|1|injection|Propofol|1 vial|10 mg/ml:98
y|1|injection|Atracurium|5 x 2.5 ml ampoules|10 mg/ml:312
y|1|injection|Vecuronium|1 vial|4 mg:92, 10 mg:198
y|1|injection|Succinylcholine|1 vial|50 mg/ml:44
y|1|injection|Neostigmine|10 x 1 ml ampoules|0.5 mg/ml:58
y|1|injection|Glycopyrrolate|5 x 1 ml ampoules|0.2 mg/ml:49
y|1|injection|Pheniramine maleate|10 x 2 ml ampoules|22.75 mg/ml:36
y|1|injection|Octreotide|1 ampoule|50 mcg/ml:198, 100 mcg/ml:342
y|1|injection|Iron sucrose|5 x 5 ml ampoules|20 mg/ml:612
y|1|injection|Erythropoietin|1 syringe|4000 IU:486, 10000 IU:1020
y|1|injection|Filgrastim|1 syringe|300 mcg:642
y|1|injection|Tetanus toxoid|1 ampoule|0.5 ml:8.6
y|1|injection|Rabies vaccine|1 vial|2.5 IU:278
y|1|injection|Mecobalamin|5 x 1 ml ampoules|500 mcg/ml:58
y|1|injection|Multivitamin infusion|1 vial|10 ml:36
n|1|injection|Water for injection|10 x 10 ml ampoules|:32, @10 x 5 ml ampoules:24
n|3|tablet|Paracetamol|10 tablets|500 mg:6.8, 650 mg@15 tablets:19.5
y|1|tablet|Ibuprofen|10 tablets|200 mg:5.4, 400 mg:8.6
y|1|tablet|Aceclofenac|10 tablets|100 mg:18
y|1|tablet|Diclofenac sodium|10 tablets|50 mg:9.8
y|1|tablet|Etoricoxib|10 tablets|60 mg:48, 90 mg:71
y|2|tablet|Amoxicillin and clavulanic acid|10 tablets|375 mg:88, 625 mg:118
y|2|tablet|Azithromycin|3 tablets|500 mg:48, 250 mg@6 tablets:47
y|2|tablet|Cefixime|10 tablets|200 mg:62, 100 mg:39
y|2|tablet|Cefuroxime axetil|10 tablets|250 mg:142, 500 mg:264
y|1|tablet|Cefpodoxime|10 tablets|100 mg:74, 200 mg:118
y|1|tablet|Ciprofloxacin|10 tablets|250 mg:17, 500 mg:28
y|1|tablet|Levofloxacin|10 tablets|500 mg:58, 750 mg:84
y|1|tablet|Ofloxacin|10 tablets|200 mg:42
y|1|tablet|Metronidazole|10 tablets|400 mg:11
y|1|tablet|Linezolid|10 tablets|600 mg:248
y|1|tablet|Faropenem|10 tablets|200 mg:486
y|2|tablet|Pantoprazole|15 tablets|20 mg:42, 40 mg:67
y|1|tablet|Rabeprazole|15 tablets|20 mg:58
y|1|tablet|Ondansetron|10 tablets|4 mg:32, 8 mg:54
y|1|tablet|Domperidone|10 tablets|10 mg:19
y|2|tablet|Metformin|10 tablets|500 mg:12, 1000 mg:24
y|2|tablet|Glimepiride|10 tablets|1 mg:24, 2 mg:38
y|1|tablet|Gliclazide|10 tablets|80 mg:44
y|1|tablet|Sitagliptin|10 tablets|50 mg:68, 100 mg:112
y|1|tablet|Teneligliptin|10 tablets|20 mg:64
y|1|tablet|Dapagliflozin|10 tablets|5 mg:72, 10 mg:98
y|2|tablet|Amlodipine|15 tablets|2.5 mg:16, 5 mg:24, 10 mg:41
y|2|tablet|Telmisartan|15 tablets|20 mg:38, 40 mg:62, 80 mg:108
y|1|tablet|Losartan|15 tablets|25 mg:34, 50 mg:61
y|1|tablet|Metoprolol succinate|15 tablets|25 mg:52, 50 mg:81
y|1|tablet|Bisoprolol|10 tablets|2.5 mg:41, 5 mg:59
y|1|tablet|Carvedilol|10 tablets|3.125 mg:22, 6.25 mg:36
y|1|tablet|Ramipril|10 tablets|2.5 mg:44, 5 mg:68
y|2|tablet|Atorvastatin|15 tablets|10 mg:58, 20 mg:104, 40 mg:162
y|2|tablet|Rosuvastatin|15 tablets|10 mg:112, 20 mg:188
y|1|tablet|Aspirin gastro-resistant|14 tablets|75 mg:4.6, 150 mg:7.2
y|2|tablet|Clopidogrel|15 tablets|75 mg:78
y|1|tablet|Ticagrelor|14 tablets|90 mg:312
y|1|tablet|Apixaban|10 tablets|2.5 mg:148, 5 mg:236
y|1|tablet|Furosemide|15 tablets|40 mg:9.8
y|1|tablet|Torsemide|15 tablets|10 mg:58, 20 mg:92
y|1|tablet|Spironolactone|15 tablets|25 mg:42, 50 mg:74
y|1|tablet|Levothyroxine|100 tablets|25 mcg:112, 50 mcg:118, 100 mcg:134
y|1|tablet|Prednisolone|15 tablets|5 mg:11, 10 mg:19, 20 mg:36
y|1|tablet|Levetiracetam|10 tablets|250 mg:54, 500 mg:98
y|1|tablet|Montelukast and levocetirizine|10 tablets|10 mg + 5 mg:96
n|1|tablet|Cetirizine|10 tablets|10 mg:12
n|1|tablet|Calcium carbonate and vitamin D3|15 tablets|500 mg + 250 IU:62
n|1|tablet|Folic acid|45 tablets|5 mg:48
n|1|tablet|Zinc sulphate|10 tablets|20 mg:18
y|2|capsule|Omeprazole|15 capsules|20 mg:34
y|1|capsule|Amoxicillin|10 capsules|250 mg:28, 500 mg:52
y|1|capsule|Doxycycline|10 capsules|100 mg:46
y|1|capsule|Tamsulosin|15 capsules|0.4 mg:148
y|1|capsule|Loperamide|10 capsules|2 mg:16
y|1|capsule|Itraconazole|10 capsules|100 mg:92, 200 mg:164
y|1|capsule|Clindamycin|10 capsules|300 mg:172
n|1|capsule|Cholecalciferol|4 capsules|60000 IU:74
n|2|syrup|Paracetamol|60 ml bottle|125 mg/5 ml:22, 250 mg/5 ml:31
y|1|syrup|Cefixime|30 ml bottle|50 mg/5 ml:38, 100 mg/5 ml:57
y|1|syrup|Amoxicillin and clavulanic acid|30 ml bottle|228.5 mg/5 ml:52
y|1|syrup|Ondansetron|30 ml bottle|2 mg/5 ml:29
n|1|syrup|Lactulose|200 ml bottle|10 g/15 ml:148
n|1|syrup|Antacid suspension|170 ml bottle|:82
y|1|syrup|Ambroxol|100 ml bottle|30 mg/5 ml:58
y|1|syrup|Sucralfate|200 ml bottle|1 g/10 ml:136
n|1|powder|Oral rehydration salts|1 sachet|21 g:15.5
n|1|powder|Psyllium husk|1 pack|100 g:88
n|1|powder|Protein supplement powder|1 pack|200 g:264
y|1|inhalation|Salbutamol nebuliser solution|5 x 2.5 ml respules|2.5 mg:31
y|1|inhalation|Budesonide nebuliser suspension|5 x 2 ml respules|0.5 mg:92, 1 mg:148
y|1|inhalation|Ipratropium and salbutamol nebuliser solution|5 x 2.5 ml respules|500 mcg + 2.5 mg:86
y|1|inhalation|Salbutamol inhaler|1 inhaler|100 mcg:104
y|1|inhalation|Formoterol and budesonide inhaler|1 inhaler|6 mcg + 200 mcg:286
y|1|drops|Moxifloxacin eye drops|5 ml bottle|0.5%:98
y|1|drops|Timolol eye drops|5 ml bottle|0.5%:48
n|1|drops|Carboxymethylcellulose eye drops|10 ml bottle|0.5%:112
n|1|drops|Saline nasal drops|10 ml bottle|0.65%:36
n|2|topical|Povidone iodine ointment|20 g tube|5%:38, 10%:52
y|1|topical|Mupirocin ointment|5 g tube|2%:92
y|1|topical|Silver sulfadiazine cream|50 g tube|1%:68
y|1|topical|Clotrimazole cream|15 g tube|1%:42
n|1|topical|Diclofenac gel|30 g tube|1%:54
n|2|solution|Povidone iodine solution|100 ml bottle|5%:58, 10%:86, 10%@500 ml bottle:312
n|1|solution|Chlorhexidine mouthwash|150 ml bottle|0.2%:78
n|1|solution|Hydrogen peroxide solution|100 ml bottle|6%:19
n|1|solution|Hand rub, ethanol based|500 ml bottle|70%:138
n|2|surgical|IV cannula with injection port|1 piece|18G:42, 20G:42, 22G:42, 24G:48
n|2|surgical|Syringe with needle, single use|1 piece|2 ml:3.2, 5 ml:4.4, 10 ml:7.2, 20 ml:12.5, 50 ml:28
n|1|surgical|Hypodermic needle|100 pieces|23G:138, 26G:138
n|2|surgical|IV infusion set|1 piece|vented:34, microdrip:58
n|1|surgical|Blood transfusion set|1 piece|:46
n|1|surgical|Three-way stopcock|1 piece|10 cm:52, 50 cm:78
n|2|surgical|Foley catheter, two way|1 piece|14 Fr:94, 16 Fr:94, 18 Fr:98
n|1|surgical|Urine collection bag|1 piece|2 litre:58
n|1|surgical|Ryle's tube|1 piece|14 Fr:24, 16 Fr:24
n|1|surgical|Suction catheter|1 piece|12 Fr:18, 14 Fr:18
n|1|surgical|Endotracheal tube, cuffed|1 piece|7.0 mm:124, 7.5 mm:124, 8.0 mm:128
n|1|surgical|Central venous catheter kit|1 kit|triple lumen:1480
n|2|surgical|Surgical gloves, sterile|1 pair|6.5:27, 7.0:27, 7.5:28
n|1|surgical|Examination gloves|100 pieces|medium:268, large:272
n|1|surgical|Surgical face mask, three ply|50 pieces|:86
n|1|surgical|Gauze swab, sterile|5 pieces|10 x 10 cm:24
n|1|surgical|Cotton roll, absorbent|1 roll|500 g:142
n|1|surgical|Elastic crepe bandage|1 roll|10 cm:78, 15 cm:112
n|1|surgical|Surgical paper tape|1 roll|2.5 cm:44, 5 cm:82
n|1|surgical|Transparent film dressing|1 piece|6 x 7 cm:38, 10 x 12 cm:76
n|1|surgical|Absorbable suture, polyglactin|1 piece|1-0:248, 2-0:236, 3-0:228
n|1|surgical|Non-absorbable suture, nylon|1 piece|2-0:92, 3-0:88
n|1|surgical|Surgical blade, sterile|100 pieces|no. 11:312, no. 15:312, no. 22:318
n|1|surgical|Dressing kit, sterile|1 kit|:118
n|1|surgical|Oxygen mask with tubing|1 piece|adult:72, child:68
n|1|surgical|Nebuliser mask kit|1 kit|adult:134, child:128
n|1|surgical|Nasal cannula|1 piece|adult:42
n|1|surgical|ECG electrode|50 pieces|adult:286
n|1|surgical|Underpad, disposable|10 pieces|60 x 90 cm:164
n|1|surgical|Adult diaper|10 pieces|medium:312, large:348
`;
