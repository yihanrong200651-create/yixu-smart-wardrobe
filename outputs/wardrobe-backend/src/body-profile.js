import {z} from 'zod';
const strength=z.number().int().min(0).max(100);
export const bodyProfile=z.object({
 version:z.literal(1),frame:z.enum(['neutral','feminine','masculine']),height_cm:z.number().int().min(140).max(210),
 upper_body:strength,lower_body:strength,shoulder_width:strength,waist_width:strength,belly_depth:strength,hip_width:strength,thigh_width:strength,calf_width:strength,arm_width:strength,leg_ratio:strength,
 skin:z.enum(['light','medium','deep']),hair_color:z.enum(['black','brown','blonde','silver']),hair_style:z.enum(['short','bob','long','none'])
}).strict();
export function profileInstructions(input){
 if(!input)return '';
 const p=bodyProfile.parse(input);
 const names={upper_body:'upper-body fullness',lower_body:'lower-body fullness',shoulder_width:'shoulder width',waist_width:'waist width',belly_depth:'abdominal fullness',hip_width:'hip width',thigh_width:'thigh fullness',calf_width:'calf fullness',arm_width:'arm fullness',leg_ratio:'leg-to-body proportion'};
 return `Confirmed adult avatar appearance: ${p.frame} presentation; ${p.skin} skin tone; ${p.hair_color} hair, ${p.hair_style} hairstyle; approximate height reference ${p.height_cm} cm. Relative visual sliders (0=less/narrower/shorter, 50=baseline, 100=more/wider/longer): ${Object.entries(names).map(([k,label])=>label+' '+p[k]).join('; ')}. These are illustration controls, NOT body measurements or a guarantee of dimensional accuracy. Apply them when creating the front image; for subsequent views preserve the approved front identity and proportions. Ignore conflicting free-text body-shape instructions. Opaque neutral base clothing, full-body neutral stance, plain background.`;
}
// Only the front may choose a profile. Other views and try-on inherit a saved snapshot.
export function profileForTask(b,source){
 const input=b.kind==='avatar'&&b.view==='front'?b.body_profile:source?.body_profile;
 return input?bodyProfile.parse(input):undefined;
}
