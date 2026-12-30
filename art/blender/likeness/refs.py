"""Points read by eye off PlayerConcepts/Details/<sex>.png (front and right profile, drawn at one scale).
FRONT: name -> (half width from the face centre in px, y in px), left and right sides averaged.
PROFILE: name -> (x px, y px). k = mm per px, set from the distance between the pupils (62 mm him, 60.3 mm her)."""
REF = {
 'male': dict(k=.72, eye_y=248, iris=43.2, lid=(1.7, 1.0), cornea=966.7,
  upper=[(0, 255.5), (.21, 246), (.53, 242), (.83, 243.5), (1, 247)], lower=[(0, 255.5), (.2, 256), (.56, 254.3), (.84, 251), (1, 247)],
  inner=23.9, outer=59.7,
  front=dict(alar=(23.6, 307), alartop=(22, 298), alarbase=(20, 314.5), nostril=(12, 318), cupid=(0, 339), peak=(7.6, 337), uplip=(18.5, 342), uplip2=(25, 346), corner=(31, 348), stom=(0, 347.5), stom2=(15, 348), lowlip=(0, 361.4), lowlip2=(15, 359), lowlip3=(21, 354.5)),
  contour=[(230, 92), (269, 93), (307, 88.5), (341, 79.5), (360.5, 68), (379.5, 52), (397, 33.5)],
  prof=dict(f1=(979.4, 162), f2=(985.5, 189.7), f3=(992.5, 210.5), glab=(994.4, 225.8), nasion=(987, 242.5), b1=(990, 257.8), b2=(998, 275.8), b3=(1005.5, 289.7), tip=(1010.5, 302.8), infra=(1007.8, 312), subn=(988.9, 318.9), phil=(988.3, 328.6), uplip=(989.7, 338.5), stom=(980, 345.3), lowlip=(983.3, 354), mental=(974.4, 369.4), pog=(974.4, 384), men0=(971.7, 395.3), menton=(957.8, 407.2), under=(930, 403.6), under2=(906.4, 399.4), throat=(897, 409)),
  jaw0=310, late=[(79, 226, 940), (70, 221, 953)], lids=(2.4, .8), neckF=(893, 748), cornerF=964, alarF=973, outerF=949, ear=dict(top=(816, 217.5), back=(794, 246.7), lobe=(837, 307), front=(841, 240)), earout=(121, 235), lobex=94, neck=(77, 385), crown=113, cran=74, length=199, gonion=(853, 350)),
 'female': dict(k=.67, eye_y=246.7, iris=45, lid=(1.7, 1.0), cornea=1008,
  upper=[(0, 254), (.21, 245), (.52, 239), (.84, 240.8), (1, 246.5)], lower=[(0, 254), (.21, 256.5), (.52, 255.5), (.85, 251.3), (1, 246.5)],
  inner=25.8, outer=64.3,
  front=dict(alar=(23.3, 303), alartop=(21.5, 295), alarbase=(20, 311), nostril=(12, 314.5), cupid=(0, 334), peak=(7, 332), uplip=(18, 338.8), uplip2=(25, 343), corner=(31.2, 345.3), stom=(0, 344), stom2=(15, 344.5), lowlip=(0, 360), lowlip2=(15, 356.3), lowlip3=(22, 350.5)),
  contour=[(230, 91), (270, 92), (299.5, 89), (321.7, 85.7), (339.7, 79.5), (364, 64.5), (382.8, 45), (397.5, 23.5)],
  prof=dict(f1=(1015, 155), f2=(1023, 175), f3=(1027.5, 195), glab=(1028.3, 216), nasion=(1023.9, 238.3), b1=(1027.5, 252), b2=(1038.6, 270), b3=(1048.3, 284), tip=(1052.5, 295.3), infra=(1049.7, 303.6), subn=(1030, 312), phil=(1029.7, 320), uplip=(1033.6, 332), stom=(1022, 343.9), lowlip=(1026, 352), mental=(1016.4, 366), pog=(1016.4, 384), men0=(1012, 395), menton=(992.8, 405), under=(965, 400.8), under2=(948, 398), throat=(936, 412)),
  jaw0=325, late=[(81, 224.5, 974), (71, 220, 988)], lids=(2.2, 1.0), neckF=(932, 790), cornerF=1005.8, alarF=1016, outerF=988, ear=dict(top=(845.6, 222), back=(822, 249.5), lobe=(869, 312.5), front=(872, 246)), earout=(123, 243), lobex=92, neck=(65.6, 385), crown=109, cran=70, length=187, gonion=(893, 352))}
