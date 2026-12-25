// Catalogue expansion overlay (2026-12-25): exercises from the 3D project that
// were not in the source dataset, corrected PT-BR names, PT-BR instructions
// for the new exercises and per-exercise prescription defaults. Generated
// from the reviewed 680-clip matrix; the source dataset and generated PT
// packs stay untouched, this overlay is consulted first.
//
// EXTRA_EXERCISES use the exact source shape (id,n,bp,eq,tg,mg,sm,st) and a
// 5-digit id range (90001+) that cannot collide with the source dataset
// (0001-5201) or user custom exercises (c<uid>). An id published here is
// never reused for a different movement.
export const EXTRA_EXERCISES = Object.freeze([
 {
  "id": "90001",
  "n": "2-to-1 landing",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the 2-to-1 landing explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90002",
  "n": "90/90 hip switches",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "groin"
  ],
  "st": [
   "Move into the starting position for the 90/90 hip switches without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90003",
  "n": "adductor groin stretch",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "adductors",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Move into the starting position for the adductor groin stretch without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90004",
  "n": "arc trainer",
  "bp": "cardio",
  "eq": "leverage machine",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves"
  ],
  "st": [
   "Set up for the arc trainer and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90005",
  "n": "arm circles front / back",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Move into the starting position for the arm circles front / back without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90006",
  "n": "assault bike",
  "bp": "cardio",
  "eq": "stationary bike",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "calves",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up for the assault bike and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90007",
  "n": "assisted pistol squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the assisted pistol squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90008",
  "n": "b-stance hip thrust",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the b-stance hip thrust with your body weight and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90009",
  "n": "backpack curls",
  "bp": "upper arms",
  "eq": "weighted",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up for the backpack curls with an added load, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90010",
  "n": "backpack row",
  "bp": "back",
  "eq": "weighted",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "forearms"
  ],
  "st": [
   "Set up for the backpack row with an added load and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90011",
  "n": "backstroke swim",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "shoulders",
   "core",
   "triceps",
   "glutes"
  ],
  "st": [
   "Set up for the backstroke swim and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90012",
  "n": "band curl",
  "bp": "upper arms",
  "eq": "band",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [],
  "st": [
   "Set up for the band curl with a resistance band, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90013",
  "n": "band external rotation",
  "bp": "shoulders",
  "eq": "band",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up for the band external rotation with a resistance band and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90014",
  "n": "band good morning",
  "bp": "upper legs",
  "eq": "band",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the band good morning with a resistance band, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90015",
  "n": "band high face pull",
  "bp": "shoulders",
  "eq": "band",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the band high face pull with a resistance band and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90016",
  "n": "band hip abduction",
  "bp": "upper legs",
  "eq": "band",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the band hip abduction with a resistance band and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90017",
  "n": "band kneeling pulldown",
  "bp": "back",
  "eq": "band",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the band kneeling pulldown with a resistance band and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90018",
  "n": "band lateral raise",
  "bp": "shoulders",
  "eq": "band",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the band lateral raise with a resistance band and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90019",
  "n": "band leg curl",
  "bp": "upper legs",
  "eq": "band",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves",
   "glutes"
  ],
  "st": [
   "Set up for the band leg curl with a resistance band and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90020",
  "n": "band pullover",
  "bp": "back",
  "eq": "band",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [],
  "st": [
   "Set up for the band pullover with a resistance band and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90021",
  "n": "band romanian deadlift",
  "bp": "upper legs",
  "eq": "band",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the band romanian deadlift with a resistance band, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90022",
  "n": "band row",
  "bp": "back",
  "eq": "band",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the band row with a resistance band and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90023",
  "n": "band seated pulldown",
  "bp": "back",
  "eq": "band",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the band seated pulldown with a resistance band and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90024",
  "n": "band shoulder dislocates",
  "bp": "shoulders",
  "eq": "band",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "upper back"
  ],
  "st": [
   "Move into the starting position for the band shoulder dislocates without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90025",
  "n": "band single arm lateral raise",
  "bp": "shoulders",
  "eq": "band",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the band single arm lateral raise with a resistance band and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90026",
  "n": "band tricep kickbacks",
  "bp": "upper legs",
  "eq": "band",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the band tricep kickbacks with a resistance band and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90027",
  "n": "band wood chopper",
  "bp": "waist",
  "eq": "band",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the band wood chopper explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90028",
  "n": "banded clamshell",
  "bp": "upper legs",
  "eq": "band",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the banded clamshell with a resistance band and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90029",
  "n": "banded eccentric tibialis raise",
  "bp": "lower legs",
  "eq": "band",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the banded eccentric tibialis raise with a resistance band and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90030",
  "n": "barbell banded back squat",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the barbell banded back squat with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90031",
  "n": "barbell behind the back 30 degree shrug",
  "bp": "back",
  "eq": "barbell",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the barbell behind the back 30 degree shrug with a barbell and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90032",
  "n": "barbell box squats",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [],
  "st": [
   "Set up for the barbell box squats with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90033",
  "n": "barbell clean and jerk",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "shoulders"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the barbell clean and jerk, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90034",
  "n": "barbell floor press",
  "bp": "chest",
  "eq": "barbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the barbell floor press with a barbell, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90035",
  "n": "barbell front rack step up knee drive",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the barbell front rack step up knee drive with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90036",
  "n": "barbell high incline bench press",
  "bp": "chest",
  "eq": "barbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the barbell high incline bench press with a barbell, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90037",
  "n": "barbell muscle snatch",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the barbell muscle snatch, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90038",
  "n": "barbell power snatch",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the barbell power snatch, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90039",
  "n": "barbell snatch",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the barbell snatch, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90040",
  "n": "barbell spinal jefferson curl",
  "bp": "waist",
  "eq": "barbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the barbell spinal jefferson curl with a barbell, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90041",
  "n": "barbell step up knee drive",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the barbell step up knee drive with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90042",
  "n": "barbell stiff leg deadlifts",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the barbell stiff leg deadlifts with a barbell, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90043",
  "n": "barbell walking lunge",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the barbell walking lunge with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90044",
  "n": "bayesian curl",
  "bp": "upper arms",
  "eq": "cable",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up for the bayesian curl with a cable machine, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90045",
  "n": "belt squat",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the belt squat with the machine, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90046",
  "n": "bench dragon flag",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up for the bench dragon flag with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90047",
  "n": "bent knee soleus raise",
  "bp": "lower legs",
  "eq": "body weight",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the bent knee soleus raise with your body weight and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90048",
  "n": "bird dog",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "glutes",
   "shoulders"
  ],
  "st": [
   "Set up for the bird dog with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90049",
  "n": "bodyweight alternating lateral lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bodyweight alternating lateral lunge with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90050",
  "n": "bodyweight box squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bodyweight box squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90051",
  "n": "bodyweight deadlift",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the bodyweight deadlift with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90052",
  "n": "bodyweight deficit reverse lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bodyweight deficit reverse lunge with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90053",
  "n": "bodyweight hip abduction",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the bodyweight hip abduction with your body weight and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90054",
  "n": "bodyweight reverse lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bodyweight reverse lunge with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90055",
  "n": "bodyweight spinal jefferson curl",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the bodyweight spinal jefferson curl with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90056",
  "n": "bodyweight squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bodyweight squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90057",
  "n": "bodyweight squat to stand",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "groin"
  ],
  "st": [
   "Move into the starting position for the bodyweight squat to stand without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90058",
  "n": "bodyweight step-up",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the bodyweight step-up with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90059",
  "n": "bounds",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "hamstrings"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the bounds explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90060",
  "n": "box jump",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the box jump explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90061",
  "n": "breaststroke swim",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "core",
   "shoulders"
  ],
  "st": [
   "Set up for the breaststroke swim and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90062",
  "n": "broad jump",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "calves"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the broad jump explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90063",
  "n": "broomstick pass throughs",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "chest"
  ],
  "st": [
   "Move into the starting position for the broomstick pass throughs without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90064",
  "n": "bulgarian split squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the bulgarian split squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90065",
  "n": "butterfly swim",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "shoulders",
   "core",
   "triceps",
   "trapezius"
  ],
  "st": [
   "Set up for the butterfly swim and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90066",
  "n": "cable 30 degree shrug",
  "bp": "back",
  "eq": "cable",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the cable 30 degree shrug with a cable machine and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90067",
  "n": "cable bar face pull",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the cable bar face pull with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90068",
  "n": "cable bench chest fly",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the cable bench chest fly with a cable machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90069",
  "n": "cable bench straight leg kickback",
  "bp": "upper legs",
  "eq": "cable",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the cable bench straight leg kickback with a cable machine and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90070",
  "n": "cable chest press",
  "bp": "chest",
  "eq": "cable",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the cable chest press with a cable machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90071",
  "n": "cable high-to-low fly",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the cable high-to-low fly with a cable machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90072",
  "n": "cable hip abduction",
  "bp": "upper legs",
  "eq": "cable",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the cable hip abduction with a cable machine and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90073",
  "n": "cable overhead press",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the cable overhead press with a cable machine at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat."
  ]
 },
 {
  "id": "90074",
  "n": "cable overhead straight bar extensions",
  "bp": "upper arms",
  "eq": "cable",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the cable overhead straight bar extensions with a cable machine and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90075",
  "n": "cable overhead tricep press",
  "bp": "upper arms",
  "eq": "cable",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the cable overhead tricep press with a cable machine, upper arms fixed in position.",
   "Extend the elbows fully by contracting the triceps, without moving the shoulders.",
   "Pause briefly at lockout, then return slowly to the stretched position.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90076",
  "n": "cable pallof press",
  "bp": "waist",
  "eq": "cable",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the cable pallof press with a cable machine and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90077",
  "n": "cable rope kneeling face pull",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the cable rope kneeling face pull with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90078",
  "n": "cable rope pullover",
  "bp": "back",
  "eq": "cable",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "core",
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the cable rope pullover with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90079",
  "n": "cable rope upright row",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the cable rope upright row with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90080",
  "n": "cable seated rope face pull",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the cable seated rope face pull with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90081",
  "n": "cable single arm high row bench supported",
  "bp": "back",
  "eq": "cable",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "shoulders"
  ],
  "st": [
   "Set up for the cable single arm high row bench supported with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90082",
  "n": "cable single arm neutral grip row",
  "bp": "back",
  "eq": "cable",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the cable single arm neutral grip row with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90083",
  "n": "cable single arm rear delt row",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the cable single arm rear delt row with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90084",
  "n": "cable single arm underhand grip row",
  "bp": "back",
  "eq": "cable",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the cable single arm underhand grip row with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90085",
  "n": "cable single leg laying leg curl",
  "bp": "upper legs",
  "eq": "cable",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up for the cable single leg laying leg curl with a cable machine and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90086",
  "n": "cable standing low to high wood chopper",
  "bp": "waist",
  "eq": "cable",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the cable standing low to high wood chopper explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90087",
  "n": "cable standing single arm chest press",
  "bp": "chest",
  "eq": "cable",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the cable standing single arm chest press with a cable machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90088",
  "n": "cable supinating row",
  "bp": "back",
  "eq": "cable",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the cable supinating row with a cable machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90089",
  "n": "cable wood chopper",
  "bp": "waist",
  "eq": "cable",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the cable wood chopper explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90090",
  "n": "captain's chair knee raise",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the captain's chair knee raise with your body weight and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90091",
  "n": "cat camel",
  "bp": "back",
  "eq": "body weight",
  "tg": "spine",
  "mg": "lower back",
  "sm": [],
  "st": [
   "Move into the starting position for the cat camel without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90092",
  "n": "chest-supported dumbbell row",
  "bp": "back",
  "eq": "dumbbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "shoulders"
  ],
  "st": [
   "Set up for the chest-supported dumbbell row with dumbbells and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90093",
  "n": "controlled forearm pronation supination",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up for the controlled forearm pronation supination with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90094",
  "n": "copenhagen plank",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "adductors",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up in the copenhagen plank position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90095",
  "n": "cossack squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the cossack squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90096",
  "n": "cross body cable tricep extension",
  "bp": "upper arms",
  "eq": "cable",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the cross body cable tricep extension with a cable machine, upper arms fixed in position.",
   "Extend the elbows fully by contracting the triceps, without moving the shoulders.",
   "Pause briefly at lockout, then return slowly to the stretched position.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90097",
  "n": "dead bug weighted",
  "bp": "waist",
  "eq": "weighted",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the dead bug weighted with an added load and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90098",
  "n": "dead hang",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [
   "upper back",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up in the dead hang position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90099",
  "n": "deficit barbell romanian deadlift",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the deficit barbell romanian deadlift with a barbell, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90100",
  "n": "deficit deadlift",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core",
   "upper back",
   "trapezius",
   "forearms"
  ],
  "st": [
   "Set up for the deficit deadlift with a barbell, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90101",
  "n": "deficit dumbbell romanian deadlift",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "core",
   "trapezius",
   "calves",
   "groin"
  ],
  "st": [
   "Set up for the deficit dumbbell romanian deadlift with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90102",
  "n": "devil press",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "chest",
   "core",
   "quadriceps",
   "triceps"
  ],
  "st": [
   "Set up with dumbbells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the devil press, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90103",
  "n": "dip bar knee raise",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "triceps",
   "shoulders"
  ],
  "st": [
   "Set up for the dip bar knee raise with your body weight, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90104",
  "n": "double kettlebell clean and press",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up with kettlebells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the double kettlebell clean and press, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90105",
  "n": "dumbbell back extension",
  "bp": "back",
  "eq": "dumbbell",
  "tg": "spine",
  "mg": "lower back",
  "sm": [
   "glutes",
   "hamstrings"
  ],
  "st": [
   "Set up for the dumbbell back extension with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90106",
  "n": "dumbbell cross body romanian deadlift",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the dumbbell cross body romanian deadlift with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90107",
  "n": "dumbbell decline crunch behind head",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the dumbbell decline crunch behind head and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90108",
  "n": "dumbbell farmer carry",
  "bp": "lower arms",
  "eq": "dumbbell",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [
   "core",
   "shoulders"
  ],
  "st": [
   "Pick up dumbbells with a firm grip and stand tall with shoulders down.",
   "Walk with short, controlled steps, keeping your trunk upright and ribs down.",
   "Do not lean away from or toward the load; keep your pace steady.",
   "Set the load down under control at the end of the prescribed time."
  ]
 },
 {
  "id": "90109",
  "n": "dumbbell feet elevated glute bridge",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the dumbbell feet elevated glute bridge with dumbbells and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90110",
  "n": "dumbbell figure four heels elevated hip thrust",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the dumbbell figure four heels elevated hip thrust with dumbbells and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90111",
  "n": "dumbbell front squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "core",
   "hamstrings",
   "shoulders",
   "trapezius"
  ],
  "st": [
   "Set up for the dumbbell front squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90112",
  "n": "dumbbell goblet alternating curtsy lunge",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell goblet alternating curtsy lunge with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90113",
  "n": "dumbbell goblet bulgarian split squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell goblet bulgarian split squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90114",
  "n": "dumbbell goblet forward lunge",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell goblet forward lunge with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90115",
  "n": "dumbbell goblet reverse lunge",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell goblet reverse lunge with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90116",
  "n": "dumbbell goblet split squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell goblet split squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90117",
  "n": "dumbbell good morning",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up for the dumbbell good morning with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90118",
  "n": "dumbbell halo",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the dumbbell halo with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90119",
  "n": "dumbbell heels elevated hip thrust",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the dumbbell heels elevated hip thrust with dumbbells and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90120",
  "n": "dumbbell lateral lunge",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the dumbbell lateral lunge with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90121",
  "n": "dumbbell laying reverse fly",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the dumbbell laying reverse fly with dumbbells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90122",
  "n": "dumbbell leg curl",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [],
  "st": [
   "Set up for the dumbbell leg curl with dumbbells and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90123",
  "n": "dumbbell neutral high incline bench press",
  "bp": "chest",
  "eq": "dumbbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the dumbbell neutral high incline bench press with dumbbells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90124",
  "n": "dumbbell overhead squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "shoulders",
   "core",
   "hamstrings",
   "trapezius"
  ],
  "st": [
   "Set up for the dumbbell overhead squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90125",
  "n": "dumbbell seated full lateral raise",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the dumbbell seated full lateral raise with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90126",
  "n": "dumbbell seated rear delt fly",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the dumbbell seated rear delt fly with dumbbells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90127",
  "n": "dumbbell seated shrug",
  "bp": "back",
  "eq": "dumbbell",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the dumbbell seated shrug with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90128",
  "n": "dumbbell side plank",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up in the dumbbell side plank position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90129",
  "n": "dumbbell single arm chest press",
  "bp": "chest",
  "eq": "dumbbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the dumbbell single arm chest press with dumbbells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90130",
  "n": "dumbbell single arm clean and press",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up with dumbbells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the dumbbell single arm clean and press, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90131",
  "n": "dumbbell single arm incline bench preacher curl",
  "bp": "upper arms",
  "eq": "dumbbell",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up for the dumbbell single arm incline bench preacher curl with dumbbells, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90132",
  "n": "dumbbell single arm neutral overhead press",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the dumbbell single arm neutral overhead press with dumbbells at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90133",
  "n": "dumbbell single leg hip thrust",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the dumbbell single leg hip thrust with dumbbells and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90134",
  "n": "dumbbell situp",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the dumbbell situp with dumbbells and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90135",
  "n": "dumbbell spinal jefferson curl",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the dumbbell spinal jefferson curl with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90136",
  "n": "dumbbell step-up high",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the dumbbell step-up high with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90137",
  "n": "dumbbell suitcase carry",
  "bp": "lower arms",
  "eq": "dumbbell",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Pick up dumbbells with a firm grip and stand tall with shoulders down.",
   "Walk with short, controlled steps, keeping your trunk upright and ribs down.",
   "Do not lean away from or toward the load; keep your pace steady.",
   "Set the load down under control at the end of the prescribed time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90138",
  "n": "dumbbell sumo squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core",
   "quadriceps"
  ],
  "st": [
   "Set up for the dumbbell sumo squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90139",
  "n": "dumbbell superman",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the dumbbell superman with dumbbells and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90140",
  "n": "dumbbell thruster",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders",
   "quadriceps"
  ],
  "st": [
   "Set up with dumbbells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the dumbbell thruster, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90141",
  "n": "dumbbell tibialis raise",
  "bp": "lower legs",
  "eq": "dumbbell",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the dumbbell tibialis raise with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90142",
  "n": "dumbbell turkish get-up",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "glutes",
   "quadriceps",
   "triceps"
  ],
  "st": [
   "Set up for the dumbbell turkish get-up with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90143",
  "n": "dumbbell walking lunges",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "calves"
  ],
  "st": [
   "Set up for the dumbbell walking lunges with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90144",
  "n": "dumbbell windmill",
  "bp": "waist",
  "eq": "dumbbell",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the dumbbell windmill with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90145",
  "n": "dumbbell wrist curl",
  "bp": "lower arms",
  "eq": "dumbbell",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up for the dumbbell wrist curl with dumbbells, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90146",
  "n": "eccentric calf lowers",
  "bp": "lower legs",
  "eq": "body weight",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the eccentric calf lowers with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90147",
  "n": "eccentric nordic assisted",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up for the eccentric nordic assisted with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90148",
  "n": "elbow side plank",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up in the elbow side plank position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90149",
  "n": "ez bar preacher curl",
  "bp": "upper arms",
  "eq": "ez barbell",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [],
  "st": [
   "Set up for the ez bar preacher curl with an EZ bar, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90150",
  "n": "ez bar upright row",
  "bp": "shoulders",
  "eq": "ez barbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the ez bar upright row with an EZ bar and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90151",
  "n": "fire hydrants",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the fire hydrants with your body weight and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90152",
  "n": "foot assisted pull-up",
  "bp": "back",
  "eq": "body weight",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the foot assisted pull-up with your body weight and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90153",
  "n": "freestyle swim",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "triceps",
   "shoulders",
   "core",
   "biceps"
  ],
  "st": [
   "Set up for the freestyle swim and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90154",
  "n": "frog pump",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the frog pump with your body weight and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90155",
  "n": "frog rock backs",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "adductors",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "quadriceps"
  ],
  "st": [
   "Move into the starting position for the frog rock backs without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90156",
  "n": "front-foot-elevated split squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the front-foot-elevated split squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90157",
  "n": "front plank on elbows",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders",
   "glutes",
   "quadriceps"
  ],
  "st": [
   "Set up in the front plank on elbows position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90158",
  "n": "glute kickback machine",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the glute kickback machine with the machine and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90159",
  "n": "good mornings",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the good mornings with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90160",
  "n": "half kneeling hip flexor rock",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Move into the starting position for the half kneeling hip flexor rock without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90161",
  "n": "hammer strength iso-lateral row",
  "bp": "back",
  "eq": "leverage machine",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "shoulders",
   "biceps"
  ],
  "st": [
   "Set up for the hammer strength iso-lateral row with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90162",
  "n": "hammer strength single arm high row",
  "bp": "back",
  "eq": "leverage machine",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "shoulders",
   "biceps"
  ],
  "st": [
   "Set up for the hammer strength single arm high row with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90163",
  "n": "hammer strength single arm iso lateral row",
  "bp": "back",
  "eq": "leverage machine",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "shoulders",
   "biceps"
  ],
  "st": [
   "Set up for the hammer strength single arm iso lateral row with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90164",
  "n": "hamstring curl",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up for the hamstring curl with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90165",
  "n": "hand plank",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up in the hand plank position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90166",
  "n": "hang clean",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "upper back",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the hang clean, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90167",
  "n": "hang power clean",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "upper back",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the hang power clean, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90168",
  "n": "hang snatch",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "shoulders",
   "hamstrings",
   "upper back",
   "core"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the hang snatch, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90169",
  "n": "heel and toe walks",
  "bp": "lower legs",
  "eq": "body weight",
  "tg": "calves",
  "mg": "calves",
  "sm": [
   "shins"
  ],
  "st": [
   "Set up for the heel and toe walks with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90170",
  "n": "heel elevated dumbbell front squat",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the heel elevated dumbbell front squat with dumbbells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90171",
  "n": "high knees running",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the high knees running and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90172",
  "n": "hiking",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "calves",
   "core",
   "upper back"
  ],
  "st": [
   "Set up for the hiking and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90173",
  "n": "hill climb repeats",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves"
  ],
  "st": [
   "Set up for the hill climb repeats and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90174",
  "n": "hip circles",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Move into the starting position for the hip circles without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90175",
  "n": "hip hinge drill",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the hip hinge drill with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90176",
  "n": "hollow body hold",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up in the hollow body hold position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90177",
  "n": "incline dumbbell fly with twist",
  "bp": "chest",
  "eq": "dumbbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the incline dumbbell fly with twist with dumbbells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90178",
  "n": "kettlebell alternating curtsy lunge",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the kettlebell alternating curtsy lunge with kettlebells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90179",
  "n": "kettlebell assisted bulgarian split squat",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the kettlebell assisted bulgarian split squat with kettlebells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90180",
  "n": "kettlebell bench press",
  "bp": "chest",
  "eq": "kettlebell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the kettlebell bench press with kettlebells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90181",
  "n": "kettlebell calf raise",
  "bp": "lower legs",
  "eq": "kettlebell",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the kettlebell calf raise with kettlebells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90182",
  "n": "kettlebell curl",
  "bp": "upper arms",
  "eq": "kettlebell",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [],
  "st": [
   "Set up for the kettlebell curl with kettlebells, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90183",
  "n": "kettlebell farmers carry",
  "bp": "lower arms",
  "eq": "kettlebell",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Pick up kettlebells with a firm grip and stand tall with shoulders down.",
   "Walk with short, controlled steps, keeping your trunk upright and ribs down.",
   "Do not lean away from or toward the load; keep your pace steady.",
   "Set the load down under control at the end of the prescribed time."
  ]
 },
 {
  "id": "90184",
  "n": "kettlebell floor press",
  "bp": "chest",
  "eq": "kettlebell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps",
   "shoulders"
  ],
  "st": [
   "Set up for the kettlebell floor press with kettlebells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90185",
  "n": "kettlebell front raise",
  "bp": "shoulders",
  "eq": "kettlebell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the kettlebell front raise with kettlebells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90186",
  "n": "kettlebell goblet curl",
  "bp": "upper arms",
  "eq": "kettlebell",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [],
  "st": [
   "Set up for the kettlebell goblet curl with kettlebells, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90187",
  "n": "kettlebell gorilla row",
  "bp": "back",
  "eq": "kettlebell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the kettlebell gorilla row with kettlebells and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90188",
  "n": "kettlebell halo",
  "bp": "shoulders",
  "eq": "kettlebell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the kettlebell halo with kettlebells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90189",
  "n": "kettlebell hip thrust",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the kettlebell hip thrust with kettlebells and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90190",
  "n": "kettlebell incline bench press",
  "bp": "chest",
  "eq": "kettlebell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the kettlebell incline bench press with kettlebells, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90191",
  "n": "kettlebell push press",
  "bp": "shoulders",
  "eq": "kettlebell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up with kettlebells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the kettlebell push press, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90192",
  "n": "kettlebell romanian deadlift",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the kettlebell romanian deadlift with kettlebells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90193",
  "n": "kettlebell shrug",
  "bp": "back",
  "eq": "kettlebell",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the kettlebell shrug with kettlebells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90194",
  "n": "kettlebell spinal jefferson curl",
  "bp": "waist",
  "eq": "kettlebell",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the kettlebell spinal jefferson curl with kettlebells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90195",
  "n": "kettlebell suitcase carry",
  "bp": "waist",
  "eq": "kettlebell",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "forearms"
  ],
  "st": [
   "Pick up kettlebells with a firm grip and stand tall with shoulders down.",
   "Walk with short, controlled steps, keeping your trunk upright and ribs down.",
   "Do not lean away from or toward the load; keep your pace steady.",
   "Set the load down under control at the end of the prescribed time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90196",
  "n": "kettlebell sumo deadlift",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core",
   "quadriceps"
  ],
  "st": [
   "Set up for the kettlebell sumo deadlift with kettlebells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90197",
  "n": "kettlebell turkish get-up",
  "bp": "waist",
  "eq": "kettlebell",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "quadriceps",
   "hamstrings",
   "trapezius",
   "upper back"
  ],
  "st": [
   "Set up for the kettlebell turkish get-up with kettlebells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90198",
  "n": "kettlebell walking lunges",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up for the kettlebell walking lunges with kettlebells, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90199",
  "n": "kickstand dumbbell romanian deadlift",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "core",
   "calves",
   "groin"
  ],
  "st": [
   "Set up for the kickstand dumbbell romanian deadlift with dumbbells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90200",
  "n": "l-sit hold parallel bars",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "triceps",
   "shoulders"
  ],
  "st": [
   "Set up in the l-sit hold parallel bars position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90201",
  "n": "landmine press",
  "bp": "shoulders",
  "eq": "barbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "chest",
   "triceps",
   "core"
  ],
  "st": [
   "Set up for the landmine press with a barbell at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat."
  ]
 },
 {
  "id": "90202",
  "n": "landmine t bar rows",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the landmine t bar rows with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90203",
  "n": "leaning cable lateral raise",
  "bp": "shoulders",
  "eq": "cable",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius",
   "core"
  ],
  "st": [
   "Set up for the leaning cable lateral raise with a cable machine and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90204",
  "n": "leaning single arm dumbbell lateral raise",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up for the leaning single arm dumbbell lateral raise with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90205",
  "n": "leg swings (front to back)",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Move into the starting position for the leg swings (front to back) without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90206",
  "n": "lever incline single arm chest press",
  "bp": "chest",
  "eq": "leverage machine",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [],
  "st": [
   "Set up for the lever incline single arm chest press with the machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90207",
  "n": "lever lateral wide pulldown",
  "bp": "back",
  "eq": "leverage machine",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "biceps",
   "trapezius"
  ],
  "st": [
   "Set up for the lever lateral wide pulldown with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90208",
  "n": "lever lying chest press plate loaded",
  "bp": "chest",
  "eq": "weighted",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the lever lying chest press plate loaded with an added load, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90209",
  "n": "lever romanian deadlift plate loaded",
  "bp": "upper legs",
  "eq": "weighted",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "lower back"
  ],
  "st": [
   "Set up for the lever romanian deadlift plate loaded with an added load, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90210",
  "n": "loaded wrist extensor eccentric",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up for the loaded wrist extensor eccentric with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90211",
  "n": "loaded wrist flexor eccentric",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up for the loaded wrist flexor eccentric with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90212",
  "n": "lunge sprint",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "calves",
   "hamstrings"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the lunge sprint explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90213",
  "n": "lying single arm lateral raise",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the lying single arm lateral raise with dumbbells and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90214",
  "n": "machine 45 degree back extension",
  "bp": "waist",
  "eq": "leverage machine",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the machine 45 degree back extension with the machine, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90215",
  "n": "machine cable v bar push downs",
  "bp": "upper arms",
  "eq": "leverage machine",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the machine cable v bar push downs with the machine and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90216",
  "n": "cable rope face pulls",
  "bp": "shoulders",
  "eq": "leverage machine",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the cable rope face pulls with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90217",
  "n": "machine goblet sissy squat",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [],
  "st": [
   "Set up for the machine goblet sissy squat with the machine, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90218",
  "n": "machine hip thrust",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the machine hip thrust with the machine and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90219",
  "n": "machine horizontal leg press",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the machine horizontal leg press with the machine, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90220",
  "n": "machine underhand row",
  "bp": "back",
  "eq": "leverage machine",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [],
  "st": [
   "Set up for the machine underhand row with the machine and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90221",
  "n": "man maker",
  "bp": "upper legs",
  "eq": "dumbbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "chest",
   "triceps",
   "core"
  ],
  "st": [
   "Set up with dumbbells and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the man maker, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90222",
  "n": "meadows row",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "trapezius",
   "biceps",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up for the meadows row with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90223",
  "n": "medicine ball throw",
  "bp": "back",
  "eq": "medicine ball",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "triceps",
   "core"
  ],
  "st": [
   "Set up with a medicine ball and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the medicine ball throw, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90224",
  "n": "narrow pulldown",
  "bp": "back",
  "eq": "body weight",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "trapezius"
  ],
  "st": [
   "Set up for the narrow pulldown with your body weight and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90225",
  "n": "neck curl",
  "bp": "neck",
  "eq": "body weight",
  "tg": "levator scapulae",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the neck curl with your body weight, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90226",
  "n": "neck extension",
  "bp": "neck",
  "eq": "body weight",
  "tg": "levator scapulae",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the neck extension with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90227",
  "n": "nordic hamstring curl",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the nordic hamstring curl with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90228",
  "n": "open book rotation",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "chest",
   "shoulders"
  ],
  "st": [
   "Move into the starting position for the open book rotation without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90229",
  "n": "overhead hold with load",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps",
   "trapezius"
  ],
  "st": [
   "Set up in the overhead hold with load position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90230",
  "n": "parallel bar support hold",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up in the parallel bar support hold position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90231",
  "n": "pendulum squat / v-squat",
  "bp": "upper legs",
  "eq": "leverage machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "core"
  ],
  "st": [
   "Set up for the pendulum squat / v-squat with the machine, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90232",
  "n": "pike push-up",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the pike push-up with your body weight, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90233",
  "n": "pilates mermaid",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "upper back",
   "shoulders"
  ],
  "st": [
   "Set up for the pilates mermaid with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90234",
  "n": "plate forward lunge",
  "bp": "upper legs",
  "eq": "weighted",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the plate forward lunge with an added load, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90235",
  "n": "plate pinch",
  "bp": "lower arms",
  "eq": "weighted",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up in the plate pinch position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90236",
  "n": "pogo hops",
  "bp": "lower legs",
  "eq": "body weight",
  "tg": "calves",
  "mg": "calves",
  "sm": [
   "quadriceps",
   "glutes"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the pogo hops explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90237",
  "n": "press sit-up",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the press sit-up with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90238",
  "n": "prone press up spinal extension",
  "bp": "back",
  "eq": "body weight",
  "tg": "spine",
  "mg": "lower back",
  "sm": [],
  "st": [
   "Move into the starting position for the prone press up spinal extension without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90239",
  "n": "prone y t raises",
  "bp": "back",
  "eq": "body weight",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up for the prone y t raises with your body weight and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90240",
  "n": "prying goblet squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "core"
  ],
  "st": [
   "Move into the starting position for the prying goblet squat without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90241",
  "n": "push jerk",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "triceps",
   "trapezius",
   "core"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the push jerk, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90242",
  "n": "quadruped bent knee hip extension",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [],
  "st": [
   "Set up for the quadruped bent knee hip extension with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90243",
  "n": "quadruped thoracic rotation",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up for the quadruped thoracic rotation with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90244",
  "n": "reverse-grip barbell bench press",
  "bp": "chest",
  "eq": "barbell",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up for the reverse-grip barbell bench press with a barbell, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90245",
  "n": "reverse hack squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the reverse hack squat with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90246",
  "n": "romanian deadlift hamstring sweeps",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes",
   "calves",
   "core",
   "groin"
  ],
  "st": [
   "Set up for the romanian deadlift hamstring sweeps with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90247",
  "n": "steady-state rowing machine",
  "bp": "cardio",
  "eq": "leverage machine",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "biceps",
   "core"
  ],
  "st": [
   "Set up for the steady-state rowing machine and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90248",
  "n": "seal row",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "shoulders"
  ],
  "st": [
   "Set up for the seal row with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90249",
  "n": "seated chin tuck neck retraction",
  "bp": "neck",
  "eq": "body weight",
  "tg": "levator scapulae",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Move into the starting position for the seated chin tuck neck retraction without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90250",
  "n": "seated lateral neck flexion hold",
  "bp": "neck",
  "eq": "body weight",
  "tg": "levator scapulae",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up in the seated lateral neck flexion hold position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90251",
  "n": "seated shoulder rolls scapular retraction",
  "bp": "back",
  "eq": "body weight",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Move into the starting position for the seated shoulder rolls scapular retraction without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90252",
  "n": "seated thoracic extension chest opener",
  "bp": "back",
  "eq": "body weight",
  "tg": "spine",
  "mg": "lower back",
  "sm": [],
  "st": [
   "Move into the starting position for the seated thoracic extension chest opener without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90253",
  "n": "seated wrist extensor stretch",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Move into the starting position for the seated wrist extensor stretch without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90254",
  "n": "seated wrist flexor stretch",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Move into the starting position for the seated wrist flexor stretch without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90255",
  "n": "selectorized torso rotation machine",
  "bp": "waist",
  "eq": "leverage machine",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the selectorized torso rotation machine with the machine and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90256",
  "n": "shadow boxing",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "core",
   "chest",
   "biceps",
   "forearms"
  ],
  "st": [
   "Set up for the shadow boxing and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90257",
  "n": "side plank lateral raise",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up in the side plank lateral raise position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90258",
  "n": "single-arm cable fly",
  "bp": "chest",
  "eq": "cable",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps",
   "core"
  ],
  "st": [
   "Set up for the single-arm cable fly with a cable machine, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90259",
  "n": "single-arm landmine press",
  "bp": "shoulders",
  "eq": "barbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "core",
   "trapezius",
   "triceps"
  ],
  "st": [
   "Set up for the single-arm landmine press with a barbell at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90260",
  "n": "single-arm landmine row",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up for the single-arm landmine row with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90261",
  "n": "single-arm overhead cable extension",
  "bp": "upper arms",
  "eq": "cable",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the single-arm overhead cable extension with a cable machine and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90262",
  "n": "single-arm tricep extension",
  "bp": "upper arms",
  "eq": "dumbbell",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up for the single-arm tricep extension with dumbbells, upper arms fixed in position.",
   "Extend the elbows fully by contracting the triceps, without moving the shoulders.",
   "Pause briefly at lockout, then return slowly to the stretched position.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90263",
  "n": "b-stance back extension",
  "bp": "back",
  "eq": "body weight",
  "tg": "spine",
  "mg": "lower back",
  "sm": [
   "glutes",
   "hamstrings"
  ],
  "st": [
   "Set up for the b-stance back extension with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90264",
  "n": "single leg balance",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "core"
  ],
  "st": [
   "Set up in the single leg balance position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90265",
  "n": "single leg balance reach",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "core"
  ],
  "st": [
   "Set up in the single leg balance reach position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90266",
  "n": "single-leg barbell squat (low box)",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the single-leg barbell squat (low box) with a barbell, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90267",
  "n": "single leg bound",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "hamstrings"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the single leg bound explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90268",
  "n": "single-leg hip thrust",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "quadriceps",
   "core"
  ],
  "st": [
   "Set up for the single-leg hip thrust with your body weight and your core braced.",
   "Move from the hip, keeping the pelvis level and the lower back quiet.",
   "Squeeze the glute hard at the end of the range for a brief pause.",
   "Return slowly to the start without losing tension.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90269",
  "n": "single leg hop",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "glutes"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the single leg hop explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90270",
  "n": "single-leg dumbbell romanian deadlift (deficit)",
  "bp": "upper legs",
  "eq": "kettlebell",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "core",
   "calves"
  ],
  "st": [
   "Set up for the single-leg dumbbell romanian deadlift (deficit) with kettlebells, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90271",
  "n": "single-leg step-down",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "core",
   "hamstrings"
  ],
  "st": [
   "Set up for the single-leg step-down with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90272",
  "n": "single legged romanian deadlifts",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the single legged romanian deadlifts with your body weight, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90273",
  "n": "sled pull",
  "bp": "upper legs",
  "eq": "sled machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "upper back",
   "core",
   "calves"
  ],
  "st": [
   "Set up for the sled pull with a sled and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90274",
  "n": "sled push/pull",
  "bp": "upper legs",
  "eq": "sled machine",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the sled push/pull with a sled and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90275",
  "n": "slider adductor slide",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "adductors",
  "mg": "glutes",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the slider adductor slide with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90276",
  "n": "single-leg slider leg curl",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up for the single-leg slider leg curl with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90277",
  "n": "smith machine calf raise",
  "bp": "lower legs",
  "eq": "smith machine",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the smith machine calf raise with the Smith machine and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90278",
  "n": "smith machine single arm shoulder press seated side on",
  "bp": "shoulders",
  "eq": "smith machine",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up for the smith machine single arm shoulder press seated side on with the Smith machine at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90279",
  "n": "smith machine standing shrugs",
  "bp": "back",
  "eq": "smith machine",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [],
  "st": [
   "Set up for the smith machine standing shrugs with the Smith machine and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90280",
  "n": "smith machine sumo romanian deadlift",
  "bp": "upper legs",
  "eq": "smith machine",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up for the smith machine sumo romanian deadlift with the Smith machine, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90281",
  "n": "snap down landing",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the snap down landing explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90282",
  "n": "snatch-grip deadlift",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "trapezius",
   "core",
   "forearms",
   "quadriceps"
  ],
  "st": [
   "Set up for the snatch-grip deadlift with a barbell, feet hip-width apart and core braced.",
   "Push the hips back with a flat back and soft knees, keeping the load close to your legs.",
   "Stop when the hamstrings are loaded and the back is still flat.",
   "Drive the hips forward to stand tall, squeezing the glutes without leaning back.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90283",
  "n": "snatch-grip high pull",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "quadriceps",
   "upper back"
  ],
  "st": [
   "Set up for the snatch-grip high pull with a barbell and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90284",
  "n": "spider curl",
  "bp": "upper arms",
  "eq": "dumbbell",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up for the spider curl with dumbbells, elbows pinned close to your sides.",
   "Curl the load up by flexing the elbows without swinging the trunk.",
   "Squeeze the biceps at the top with wrists straight.",
   "Lower slowly to full extension and repeat."
  ]
 },
 {
  "id": "90285",
  "n": "spiderman stretch",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "adductors",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "hamstrings"
  ],
  "st": [
   "Move into the starting position for the spiderman stretch without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90286",
  "n": "split jerk",
  "bp": "upper legs",
  "eq": "barbell",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "triceps",
   "trapezius",
   "core"
  ],
  "st": [
   "Set up with a barbell and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the split jerk, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90287",
  "n": "split squat isometric hold",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "hamstrings",
   "core",
   "calves"
  ],
  "st": [
   "Set up in the split squat isometric hold position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90288",
  "n": "squat thrusts",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "core"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the squat thrusts explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90289",
  "n": "squat to calf raise",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "calves",
   "glutes"
  ],
  "st": [
   "Set up for the squat to calf raise with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90290",
  "n": "stability ball feet elevated push-up",
  "bp": "chest",
  "eq": "stability ball",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the stability ball feet elevated push-up with a stability ball, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90291",
  "n": "stability ball leg curl",
  "bp": "upper legs",
  "eq": "stability ball",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the stability ball leg curl with a stability ball and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90292",
  "n": "standing high-to-low cable chop",
  "bp": "waist",
  "eq": "cable",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "quadriceps",
   "shoulders"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the standing high-to-low cable chop explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90293",
  "n": "standing calf raise machine shrug",
  "bp": "lower legs",
  "eq": "leverage machine",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the standing calf raise machine shrug with the machine and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90294",
  "n": "standing neutral grip dumbbell overhead press",
  "bp": "shoulders",
  "eq": "dumbbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up for the standing neutral grip dumbbell overhead press with dumbbells at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat."
  ]
 },
 {
  "id": "90295",
  "n": "standing wall shoulder opening stretch",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "chest"
  ],
  "st": [
   "Move into the starting position for the standing wall shoulder opening stretch without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90296",
  "n": "step-up with knee drive",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [],
  "st": [
   "Set up for the step-up with knee drive with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90297",
  "n": "straight bar bench mid row",
  "bp": "back",
  "eq": "body weight",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "shoulders",
   "forearms"
  ],
  "st": [
   "Set up for the straight bar bench mid row with your body weight and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90298",
  "n": "supermans",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "lower back",
   "glutes"
  ],
  "st": [
   "Set up for the supermans with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90299",
  "n": "suspension assisted hip hinge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted hip hinge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted hip hinge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90300",
  "n": "suspension assisted jump squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "calves"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted jump squat.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted jump squat slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90301",
  "n": "suspension assisted lateral lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "quadriceps",
   "hamstrings"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted lateral lunge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted lateral lunge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90302",
  "n": "suspension assisted reverse lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "calves"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted reverse lunge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted reverse lunge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90303",
  "n": "suspension assisted single leg hinge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted single leg hinge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted single leg hinge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90304",
  "n": "suspension assisted single leg squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension assisted single leg squat.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension assisted single leg squat slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90305",
  "n": "suspension atomic push-up",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension atomic push-up.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension atomic push-up slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90306",
  "n": "suspension biceps curl",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension biceps curl.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension biceps curl slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90307",
  "n": "suspension body saw",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension body saw.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension body saw slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90308",
  "n": "suspension burpee",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension burpee.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension burpee slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90309",
  "n": "suspension chest fly",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension chest fly.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension chest fly slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90310",
  "n": "suspension chest press",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps",
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension chest press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension chest press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90311",
  "n": "suspension chest stretch",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension chest stretch.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension chest stretch slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90312",
  "n": "suspension clock press",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension clock press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension clock press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90313",
  "n": "suspension crossing balance lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "groin"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension crossing balance lunge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension crossing balance lunge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90314",
  "n": "suspension face pull",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension face pull.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension face pull slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90315",
  "n": "suspension feet elevated push-up",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension feet elevated push-up.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension feet elevated push-up slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90316",
  "n": "suspension half kneeling hip flexor stretch",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension half kneeling hip flexor stretch.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension half kneeling hip flexor stretch slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90317",
  "n": "suspension hamstring curl",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes",
   "core"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension hamstring curl.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension hamstring curl slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90318",
  "n": "suspension hamstring stretch",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension hamstring stretch.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension hamstring stretch slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90319",
  "n": "suspension high plank",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension high plank.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension high plank slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90320",
  "n": "suspension hip press",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "core"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension hip press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension hip press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90321",
  "n": "suspension i raise",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension i raise.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension i raise slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90322",
  "n": "suspension inverted biceps curl",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension inverted biceps curl.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension inverted biceps curl slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90323",
  "n": "suspension inverted shoulder press",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension inverted shoulder press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension inverted shoulder press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90324",
  "n": "suspension knee tuck",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension knee tuck.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension knee tuck slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90325",
  "n": "suspension kneeling rollout",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "upper back",
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension kneeling rollout.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension kneeling rollout slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90326",
  "n": "suspension kneeling triceps extension",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension kneeling triceps extension.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension kneeling triceps extension slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90327",
  "n": "suspension lunge",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "calves"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension lunge.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension lunge slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90328",
  "n": "suspension mountain climber",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension mountain climber.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension mountain climber slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90329",
  "n": "suspension pike",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension pike.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension pike slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90330",
  "n": "suspension power pull",
  "bp": "back",
  "eq": "body weight",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "biceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension power pull.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension power pull slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90331",
  "n": "suspension resisted rotation",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension resisted rotation.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension resisted rotation slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90332",
  "n": "suspension reverse biceps curl",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension reverse biceps curl.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension reverse biceps curl slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90333",
  "n": "suspension shoulder scarecrow",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension shoulder scarecrow.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension shoulder scarecrow slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90334",
  "n": "suspension side plank",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "glutes"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension side plank.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension side plank slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90335",
  "n": "suspension single arm biceps curl",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension single arm biceps curl.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension single arm biceps curl slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90336",
  "n": "suspension single arm chest press",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "triceps",
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension single arm chest press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension single arm chest press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90337",
  "n": "suspension single arm row",
  "bp": "back",
  "eq": "body weight",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "biceps",
   "shoulders",
   "core"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension single arm row.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension single arm row slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90338",
  "n": "suspension single leg chest press",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension single leg chest press.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension single leg chest press slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time. Work one side at a time and repeat on the other side."
  ]
 },
 {
  "id": "90339",
  "n": "suspension split fly",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "trapezius"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension split fly.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension split fly slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90340",
  "n": "suspension sprinter start",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "calves"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension sprinter start.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension sprinter start slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90341",
  "n": "suspension squat",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension squat.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension squat slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90342",
  "n": "suspension squat row",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "upper back",
   "glutes"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension squat row.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension squat row slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90343",
  "n": "suspension standing triceps extension",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "triceps",
  "mg": "triceps",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension standing triceps extension.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension standing triceps extension slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90344",
  "n": "suspension t fly",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension t fly.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension t fly slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90345",
  "n": "suspension w fly",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "upper back"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension w fly.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension w fly slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90346",
  "n": "suspension y raise",
  "bp": "shoulders",
  "eq": "body weight",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "core"
  ],
  "st": [
   "Set up the suspension trainer and hold the handles or place your feet in the cradles as shown for the suspension y raise.",
   "Walk your feet to set the body angle that matches your level, keeping a straight line from head to heels.",
   "Perform the suspension y raise slowly, controlling the straps without letting them go slack.",
   "Return to the start under control, keeping your core braced throughout.",
   "Repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90347",
  "n": "swim kick drill",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "core",
   "calves"
  ],
  "st": [
   "Set up for the swim kick drill and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90348",
  "n": "swim pull drill",
  "bp": "cardio",
  "eq": "body weight",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "shoulders",
   "triceps",
   "core"
  ],
  "st": [
   "Set up for the swim pull drill and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90349",
  "n": "thoracic extension over foam roller",
  "bp": "back",
  "eq": "roller",
  "tg": "lats",
  "mg": "latissimus dorsi",
  "sm": [
   "shoulders",
   "lower back"
  ],
  "st": [
   "Move into the starting position for the thoracic extension over foam roller without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90350",
  "n": "tibialis raise",
  "bp": "lower legs",
  "eq": "body weight",
  "tg": "calves",
  "mg": "calves",
  "sm": [],
  "st": [
   "Set up for the tibialis raise with your body weight and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90351",
  "n": "toes-to-bar",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "upper back",
   "forearms",
   "shoulders",
   "quadriceps"
  ],
  "st": [
   "Set up for the toes-to-bar with your body weight and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90352",
  "n": "towel hang",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up in the towel hang position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90353",
  "n": "towel isometric curls",
  "bp": "upper arms",
  "eq": "body weight",
  "tg": "biceps",
  "mg": "biceps",
  "sm": [
   "forearms"
  ],
  "st": [
   "Set up in the towel isometric curls position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90354",
  "n": "towel slide leg curl",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "hamstrings",
  "mg": "hamstrings",
  "sm": [
   "glutes",
   "calves",
   "core"
  ],
  "st": [
   "Set up for the towel slide leg curl with your body weight and the working joint aligned with the resistance.",
   "Move through the full comfortable range, contracting the target muscle hard.",
   "Pause briefly at the end of the range.",
   "Return slowly without letting the load drop, and repeat."
  ]
 },
 {
  "id": "90355",
  "n": "trap bar carry",
  "bp": "lower arms",
  "eq": "trap bar",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [
   "trapezius",
   "core",
   "quadriceps",
   "shoulders"
  ],
  "st": [
   "Pick up a trap bar with a firm grip and stand tall with shoulders down.",
   "Walk with short, controlled steps, keeping your trunk upright and ribs down.",
   "Do not lean away from or toward the load; keep your pace steady.",
   "Set the load down under control at the end of the prescribed time."
  ]
 },
 {
  "id": "90356",
  "n": "trap bar shrug",
  "bp": "back",
  "eq": "trap bar",
  "tg": "traps",
  "mg": "trapezius",
  "sm": [
   "shoulders"
  ],
  "st": [
   "Set up for the trap bar shrug with a trap bar and a tall, braced posture.",
   "Move the load through the path shown, leading with the elbows and keeping wrists neutral.",
   "Pause briefly at the top without shrugging or leaning away.",
   "Lower slowly under control and repeat."
  ]
 },
 {
  "id": "90357",
  "n": "tuck jump",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "calves"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the tuck jump explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90358",
  "n": "underhand barbell row",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "trapezius",
   "biceps",
   "core"
  ],
  "st": [
   "Set up for the underhand barbell row with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90359",
  "n": "v-up",
  "bp": "waist",
  "eq": "body weight",
  "tg": "abs",
  "mg": "core",
  "sm": [
   "quadriceps"
  ],
  "st": [
   "Set up for the v-up with your body weight and brace your core before moving.",
   "Move slowly through the range shown, exhaling as you contract the abdominals.",
   "Keep the pelvis and ribs controlled; do not pull with the neck or swing.",
   "Return under control to the start and repeat."
  ]
 },
 {
  "id": "90360",
  "n": "versaclimber",
  "bp": "cardio",
  "eq": "leverage machine",
  "tg": "cardiovascular system",
  "mg": "quadriceps",
  "sm": [
   "shoulders",
   "core",
   "calves",
   "biceps"
  ],
  "st": [
   "Set up for the versaclimber and start at an easy pace to warm up.",
   "Build to a moderate, sustainable rhythm with tall posture and relaxed shoulders.",
   "Keep the movement continuous and rhythmic for the prescribed time.",
   "Slow down gradually at the end instead of stopping abruptly."
  ]
 },
 {
  "id": "90361",
  "n": "vertical jump",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "glutes",
   "calves"
  ],
  "st": [
   "Stand tall with feet about hip-width apart and brace your core.",
   "Load the hips and knees, then perform the vertical jump explosively.",
   "Land softly with knees tracking over the toes and hips back to absorb the impact.",
   "Reset your balance before the next repetition instead of rushing.",
   "Stop the set if landing quality drops."
  ]
 },
 {
  "id": "90362",
  "n": "walking knee hugs",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "glutes",
  "mg": "glutes",
  "sm": [
   "hamstrings",
   "calves"
  ],
  "st": [
   "Move into the starting position for the walking knee hugs without forcing the range.",
   "Ease into the stretch or mobility position until you feel a gentle pull, never pain.",
   "Breathe slowly and hold or move gently through the range as shown.",
   "Return to the start under control and repeat on the other side when applicable."
  ]
 },
 {
  "id": "90363",
  "n": "walking lunge with twist",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "core"
  ],
  "st": [
   "Set up for the walking lunge with twist with your body weight, feet planted and core braced.",
   "Lower by bending the hips and knees together, keeping the chest up and knees tracking over the toes.",
   "Reach the depth shown while keeping pressure through the whole foot.",
   "Drive through the floor to stand back up, squeezing the glutes at the top.",
   "Repeat for the prescribed repetitions."
  ]
 },
 {
  "id": "90364",
  "n": "wall ball",
  "bp": "upper legs",
  "eq": "medicine ball",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [
   "hamstrings",
   "core",
   "triceps",
   "calves"
  ],
  "st": [
   "Set up with a medicine ball and brace your core with a flat back and hips loaded.",
   "Drive explosively through the floor to perform the wall ball, keeping the load close to your body.",
   "Finish in the receiving or overhead position with joints locked and balance controlled.",
   "Lower the load under control, reset your position, and repeat.",
   "Use a load you can move fast with clean technique on every repetition."
  ]
 },
 {
  "id": "90365",
  "n": "wall sit",
  "bp": "upper legs",
  "eq": "body weight",
  "tg": "quads",
  "mg": "quadriceps",
  "sm": [],
  "st": [
   "Set up in the wall sit position with your core braced and joints stacked.",
   "Hold the position still, breathing steadily without letting your hips sag or rotate.",
   "Keep tension through the whole body for the prescribed time.",
   "Lower yourself under control and rest before the next set."
  ]
 },
 {
  "id": "90366",
  "n": "weighted parallel bar straight leg raise",
  "bp": "waist",
  "eq": "weighted",
  "tg": "abs",
  "mg": "core",
  "sm": [],
  "st": [
   "Set up for the weighted parallel bar straight leg raise with an added load and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90367",
  "n": "wide incline push-up",
  "bp": "chest",
  "eq": "body weight",
  "tg": "pectorals",
  "mg": "chest",
  "sm": [],
  "st": [
   "Set up for the wide incline push-up with your body weight, shoulder blades pulled back and down.",
   "Lower the load or your body under control until the chest is stretched, elbows at a comfortable angle.",
   "Press back up in a smooth arc without bouncing or shrugging.",
   "Finish with arms extended and chest squeezed, then repeat.",
   "Keep wrists stacked over elbows throughout."
  ]
 },
 {
  "id": "90368",
  "n": "wrist roller",
  "bp": "lower arms",
  "eq": "body weight",
  "tg": "forearms",
  "mg": "forearms",
  "sm": [],
  "st": [
   "Set up for the wrist roller with your body weight and brace your core.",
   "Perform the movement exactly as shown, through a full comfortable range.",
   "Control both the lifting and lowering phases without momentum.",
   "Return to the start and repeat for the prescribed repetitions or time."
  ]
 },
 {
  "id": "90369",
  "n": "yates row",
  "bp": "back",
  "eq": "barbell",
  "tg": "upper back",
  "mg": "upper back",
  "sm": [
   "trapezius",
   "biceps",
   "core"
  ],
  "st": [
   "Set up for the yates row with a barbell and a firm grip, chest tall.",
   "Pull by driving the elbows down and back, squeezing the shoulder blades together.",
   "Pause briefly at the end of the pull without shrugging or swinging.",
   "Return slowly to a full stretch under control and repeat."
  ]
 },
 {
  "id": "90370",
  "n": "z press",
  "bp": "shoulders",
  "eq": "barbell",
  "tg": "delts",
  "mg": "shoulders",
  "sm": [
   "triceps",
   "trapezius",
   "core",
   "chest"
  ],
  "st": [
   "Set up for the z press with a barbell at shoulder height and core braced.",
   "Press the load overhead until the arms are extended, without arching the lower back.",
   "Keep the ribs down and glutes tight as the load passes your face.",
   "Lower under control back to shoulder height and repeat."
  ]
 },
 {
  "id": "90371",
  "n": "chest supported incline dumbbell press",
  "bp": "chest",
  "eq": "dumbbell",
  "tg": "pectorals",
  "mg": "triceps",
  "sm": [
   "shoulders",
   "triceps"
  ],
  "st": [
   "Set an incline bench to about 30 to 45 degrees and lie face down with your chest supported on the pad.",
   "Hold a dumbbell in each hand with your arms hanging toward the floor, palms facing each other or slightly turned.",
   "Press the dumbbells up and slightly forward until your arms are extended, keeping your chest on the pad.",
   "Lower the dumbbells slowly back to the start, feeling a stretch across your chest.",
   "Repeat for the desired number of repetitions."
  ]
 }
])

// PT-BR display names that win over the generated pack: every new/activated
// exercise plus corrections where the generated name hid the real execution
// (equipment, grip, position) of an already-active exercise.
export const PT_NAME_OVERRIDES = Object.freeze({
 "0489": "Extensão de tronco",
 "1408": "Ponte de glúteos com faixa elástica",
 "0058": "Elevação de quadril com barra",
 "1457": "Desenvolvimento em pé com barra",
 "0074": "Levantamento terra parcial no suporte com barra",
 "0095": "Encolhimento de ombros com barra",
 "0060": "Tríceps testa com barra",
 "0043": "Agachamento com barra",
 "0129": "Mergulho no banco",
 "0003": "Abdominal bicicleta",
 "0687": "Rotação russa",
 "0868": "Rosca com barra reta no cabo",
 "0201": "Tríceps na polia com barra reta",
 "0225": "Crucifixo inverso cruzado no cabo",
 "0228": "Coice de glúteo no cabo",
 "0178": "Elevação lateral unilateral na polia baixa",
 "0165": "Rosca martelo com corda no cabo",
 "1722": "Extensão de tríceps acima da cabeça com corda no cabo",
 "0200": "Tríceps na polia com corda",
 "0279": "Flexão de braços declinada",
 "0282": "Abdominal completo declinado",
 "0410": "Agachamento búlgaro com halteres",
 "0294": "Rosca direta com halteres",
 "0318": "Rosca inclinada com halteres",
 "0381": "Avanço reverso com halteres",
 "0293": "Remada curvada bilateral com halteres",
 "0292": "Remada curvada unilateral com halter",
 "0846": "Rotação russa com halteres",
 "0405": "Desenvolvimento sentado com halteres",
 "0389": "Extensão de tríceps acima da cabeça sentado com halter",
 "0406": "Encolhimento de ombros com halteres",
 "0407": "Flexão lateral de tronco com halteres",
 "0351": "Tríceps testa com halteres",
 "0431": "Subida no banco baixo com halteres",
 "0333": "Coice de tríceps com halter",
 "0385": "Extensão de punhos com halteres",
 "3470": "Avanço à frente",
 "3013": "Ponte de glúteos",
 "2355": "Elevação de joelhos suspenso na barra",
 "0472": "Elevação de pernas suspenso na barra",
 "1385": "Elevação de panturrilhas no leg press",
 "0493": "Flexão de braços inclinada",
 "2138": "Bicicleta ergométrica (spinning)",
 "2612": "Pular corda",
 "3224": "Polichinelo",
 "0549": "Swing com kettlebell",
 "3418": "Barra fixa em L",
 "0198": "Puxada alta",
 "0586": "Mesa flexora deitada",
 "0865": "Elevação de pernas estendidas deitado",
 "0017": "Barra fixa assistida na máquina",
 "0577": "Supino na máquina",
 "0743": "Agachamento hack na máquina",
 "0597": "Abdução de quadril na máquina",
 "0584": "Elevação lateral na máquina",
 "0585": "Extensão de pernas na máquina",
 "0739": "Leg press 45°",
 "0606": "Remada cavalinho na máquina de anilhas",
 "0592": "Rosca Scott na máquina",
 "0861": "Remada sentada no cabo",
 "0818": "Puxada alta com pegada neutra",
 "0651": "Barra fixa com pegada neutra",
 "0979": "Pressão Pallof com faixa elástica",
 "1759": "Agachamento pistol",
 "0834": "Elevação frontal com anilha",
 "0080": "Rosca com pegada invertida com barra",
 "0593": "Hiperextensão reversa",
 "0594": "Elevação de panturrilhas sentado na máquina",
 "0603": "Desenvolvimento na máquina",
 "1757": "Levantamento terra romeno unilateral com halteres",
 "3645": "Ponte de glúteos unilateral",
 "2142": "Ski erg",
 "0748": "Supino no Smith",
 "0768": "Agachamento búlgaro no Smith",
 "2311": "Simulador de escadas",
 "0605": "Elevação de panturrilhas em pé na máquina",
 "3165": "Remada com toalha no batente da porta",
 "0841": "Barra fixa com carga",
 "0197": "Puxada alta com pegada aberta",
 "1311": "Flexão de braços aberta",
 "0970": "Barra fixa assistida com faixa elástica",
 "0997": "Desenvolvimento com faixa elástica",
 "0991": "Pull-through com faixa elástica",
 "1018": "Encolhimento de ombros com faixa elástica",
 "0628": "Caminhada lateral com faixa elástica (monster walk)",
 "0099": "Agachamento búlgaro com barra",
 "0028": "Clean e desenvolvimento com barra",
 "0031": "Rosca direta com barra",
 "0054": "Avanço à frente alternado com barra",
 "0041": "Elevação frontal com barra",
 "0046": "Agachamento hack com barra",
 "0073": "Pulôver com barra",
 "0076": "Remada para deltoide posterior com barra",
 "0078": "Avanço reverso com barra",
 "2810": "Agachamento afundo com barra",
 "3305": "Thruster com barra",
 "0128": "Corda naval",
 "0788": "Desenvolvimento atrás da nuca com barra",
 "2204": "Body saw no rolo",
 "0284": "Elevação de panturrilhas burro (donkey)",
 "3211": "Flexão de braços com joelhos no chão",
 "0105": "Desenvolvimento Bradford com barra",
 "0206": "Rosca invertida com barra no cabo",
 "0151": "Supino no cabo",
 "1261": "Supino declinado no cabo",
 "0235": "Rotação externa de ombro no cabo",
 "0169": "Supino inclinado no cabo",
 "0179": "Crucifixo unilateral de baixo para cima no cabo",
 "0196": "Pull-through no cabo",
 "0234": "Remada em pé com barra V no cabo",
 "0214": "Remada unilateral sentada no cabo",
 "0222": "Flexão lateral de tronco no cabo",
 "1723": "Tríceps na polia unilateral com corda",
 "0860": "Coice de tríceps no cabo",
 "0246": "Remada alta no cabo",
 "0247": "Flexão de punhos no cabo",
 "1326": "Barra fixa supinada",
 "0106": "Rosca com pegada fechada com barra",
 "0490": "Flexão de braços inclinada com pegada fechada",
 "0298": "Rosca martelo cruzado",
 "0299": "Desenvolvimento cubano com halteres",
 "0277": "Abdominal declinado",
 "1300": "Supino declinado na máquina",
 "0336": "Avanço à frente alternado com halteres",
 "0660": "Flexão de braços com pegada fechada apoiada nos halteres",
 "3643": "Agachamento cossack com halteres",
 "0300": "Levantamento terra com halteres",
 "0302": "Crucifixo declinado com halteres",
 "1646": "Rosca Scott martelo com halteres",
 "0319": "Crucifixo inclinado com halteres",
 "0325": "Elevação frontal inclinada com halteres",
 "0320": "Rosca martelo inclinada com halteres",
 "0327": "Remada inclinada com halteres (cotovelos junto ao corpo)",
 "0345": "Elevação lateral posterior unilateral deitado com halter",
 "0372": "Rosca Scott com halteres",
 "0375": "Pulôver com halteres",
 "1700": "Push press com halteres",
 "0396": "Elevação lateral sentado com halteres",
 "0363": "Remada alta unilateral com halter",
 "0409": "Elevação de panturrilhas unilateral com halteres",
 "0413": "Agachamento com halteres",
 "1670": "Rosca unilateral em pé com halter",
 "1671": "Rosca martelo unilateral em pé com halter",
 "0432": "Levantamento terra stiff com halteres",
 "0437": "Remada alta com halteres",
 "2141": "Elíptico",
 "0452": "Rosca Scott invertida com barra W",
 "0040": "Elevação frontal e pulôver com barra",
 "0581": "Remada alta na máquina",
 "1299": "Supino inclinado na máquina",
 "0492": "Flexão inclinada com salto em profundidade",
 "3666": "Caminhada inclinada na esteira",
 "0499": "Remada invertida",
 "0052": "Supino JM com barra",
 "0534": "Agachamento goblet com kettlebell",
 "0521": "Remada renegada com kettlebells",
 "1345": "Remada curvada bilateral com kettlebells",
 "0546": "Desenvolvimento sentado com kettlebell",
 "0541": "Remada unilateral com kettlebell",
 "0550": "Thruster com kettlebell",
 "0554": "Moinho com kettlebell",
 "0335": "Elevação lateral para frontal com halteres",
 "0685": "Corrida longa",
 "1460": "Avanço caminhando",
 "0248": "Remada deitado com barra curva",
 "1425": "Leg press 45° unilateral",
 "0573": "Extensão de tronco na máquina",
 "1452": "Abdominal na máquina",
 "1451": "Mergulho sentado na máquina",
 "0587": "Desenvolvimento militar na máquina de anilhas",
 "0598": "Adução de quadril na máquina",
 "2285": "Pulôver na máquina",
 "1350": "Remada sentada com pegada neutra na máquina",
 "0596": "Crucifixo na máquina",
 "0579": "Puxada alta na máquina",
 "0607": "Extensão de tríceps na máquina",
 "0631": "Muscle-up",
 "0352": "Supino com pegada neutra com halteres",
 "0545": "Flexão pliométrica com kettlebells",
 "0648": "Power clean com barra",
 "3145": "Flexão de braços plus",
 "0494": "Flexão de braços inclinada com pegada invertida",
 "0207": "Tríceps na polia com pegada invertida",
 "0602": "Crucifixo inverso na máquina (voador invertido)",
 "0002": "Flexão lateral de tronco no banco romano a 45°",
 "1368": "Círculos de tornozelo sentado",
 "0091": "Desenvolvimento militar sentado com barra",
 "0391": "Rosca sentado com halteres",
 "0599": "Cadeira flexora",
 "3147": "Inclinação pélvica sentado",
 "0361": "Desenvolvimento unilateral com halteres",
 "3888": "Arranco unilateral com halteres",
 "0323": "Elevação lateral unilateral no banco inclinado com halter",
 "0539": "Desenvolvimento militar unilateral lateral com kettlebell",
 "3563": "Puxada alta unilateral no cabo",
 "0735": "Abdominal completo",
 "3361": "Salto lateral do patinador",
 "1359": "Remada curvada no Smith",
 "0751": "Supino com pegada fechada no Smith",
 "0753": "Supino declinado no Smith",
 "1433": "Agachamento frontal no Smith",
 "0757": "Supino inclinado no Smith",
 "0765": "Desenvolvimento sentado no Smith",
 "3281": "Agachamento frontal no Smith com pegada pronada",
 "0776": "Puxada de arranco com barra",
 "0414": "Desenvolvimento alternado em pé com halteres",
 "0426": "Desenvolvimento em pé com halteres",
 "0117": "Levantamento terra sumô",
 "0808": "Remada em suspensão",
 "0436": "Extensão de tríceps Tate com halteres",
 "0811": "Levantamento terra com barra hexagonal",
 "0553": "Desenvolvimento militar com dois kettlebells",
 "0122": "Supino com pegada aberta com barra",
 "0113": "Rosca com pegada aberta com barra",
 "1429": "Barra fixa com pegada aberta",
 "0218": "Remada sentada com pegada aberta no cabo",
 "0127": "Agachamento zercher com barra",
 "0439": "Rosca Zottman com halteres",
 "90001": "Aterrissagem de duas pernas para uma",
 "90002": "Mobilidade de quadril 90/90",
 "90003": "Alongamento de adutores e virilha",
 "90004": "Elíptico arc trainer",
 "90005": "Círculos com os braços (frente e trás)",
 "90006": "Bicicleta assault bike",
 "90007": "Agachamento pistol assistido",
 "90008": "Elevação de quadril em base B (staggered)",
 "90009": "Rosca unilateral com mochila",
 "90010": "Remada curvada com mochila",
 "90011": "Natação costas",
 "90012": "Rosca direta com faixa elástica",
 "90013": "Rotação externa de ombro com faixa elástica",
 "90014": "Bom-dia com faixa elástica",
 "90015": "Face pull alto com faixa elástica",
 "90016": "Abdução de quadril em pé com faixa elástica",
 "90017": "Puxada alta ajoelhada com faixa elástica",
 "90018": "Elevação lateral com faixa elástica",
 "90019": "Flexão de joelhos com faixa elástica",
 "90020": "Pulôver com faixa elástica",
 "90021": "Levantamento terra romeno com faixa elástica",
 "90022": "Remada com faixa elástica",
 "90023": "Puxada alta sentada com faixa elástica",
 "90024": "Passagem de ombros com faixa elástica",
 "90025": "Elevação lateral unilateral com faixa elástica",
 "90026": "Coice de tríceps com faixa elástica",
 "90027": "Lenhador com faixa elástica",
 "90028": "Concha com faixa elástica",
 "90029": "Elevação de tibial anterior excêntrica com faixa elástica",
 "90030": "Agachamento com barra e faixa elástica",
 "90031": "Encolhimento de ombros com barra atrás do corpo inclinado a 30°",
 "90032": "Agachamento no caixote com barra",
 "90033": "Arremesso completo com barra",
 "90034": "Supino no chão com barra",
 "90035": "Subida no banco com barra na frente e elevação de joelho",
 "90036": "Supino bem inclinado com barra",
 "90037": "Arranco muscular com barra",
 "90038": "Arranco de potência com barra",
 "90039": "Arranco com barra",
 "90040": "Flexão de coluna Jefferson com barra",
 "90041": "Subida no banco com barra e elevação de joelho",
 "90042": "Levantamento terra stiff com barra",
 "90043": "Avanço caminhando com barra",
 "90044": "Rosca bayesiana no cabo",
 "90045": "Agachamento com cinto (belt squat)",
 "90046": "Dragon flag no banco",
 "90047": "Elevação de panturrilhas com joelhos flexionados (sóleo)",
 "90048": "Bird dog (perdigueiro)",
 "90049": "Avanço lateral alternado",
 "90050": "Agachamento no caixote",
 "90051": "Levantamento terra com peso corporal",
 "90052": "Avanço reverso em déficit",
 "90053": "Abdução de quadril em pé",
 "90054": "Avanço reverso",
 "90055": "Flexão de coluna Jefferson",
 "90056": "Agachamento livre",
 "90057": "Agachamento com toque nos pés (squat to stand)",
 "90058": "Subida no banco",
 "90059": "Saltos alternados em deslocamento (bounds)",
 "90060": "Salto no caixote",
 "90061": "Natação peito",
 "90062": "Salto horizontal",
 "90063": "Passagem de ombros com bastão",
 "90064": "Agachamento búlgaro",
 "90065": "Natação borboleta",
 "90066": "Encolhimento de ombros inclinado a 30° no cabo",
 "90067": "Face pull com barra no cabo",
 "90068": "Crucifixo deitado no banco no cabo",
 "90069": "Coice de glúteo com perna estendida no banco no cabo",
 "90070": "Supino em pé no cabo",
 "90071": "Crucifixo de cima para baixo no cabo",
 "90072": "Abdução de quadril em pé no cabo",
 "90073": "Desenvolvimento no cabo",
 "90074": "Extensão de tríceps acima da cabeça com barra reta no cabo",
 "90075": "Extensão de tríceps acima da cabeça no cabo",
 "90076": "Pressão Pallof no cabo",
 "90077": "Face pull ajoelhado com corda no cabo",
 "90078": "Pulôver com corda no cabo",
 "90079": "Remada alta com corda no cabo",
 "90080": "Face pull sentado com corda no cabo",
 "90081": "Remada alta unilateral no cabo com apoio no banco",
 "90082": "Remada unilateral com pegada neutra no cabo",
 "90083": "Remada unilateral para deltoide posterior no cabo",
 "90084": "Remada unilateral supinada no cabo",
 "90085": "Flexão de joelho unilateral deitado no cabo",
 "90086": "Lenhador de baixo para cima no cabo",
 "90087": "Supino unilateral em pé no cabo",
 "90088": "Remada com supinação no cabo",
 "90089": "Lenhador no cabo",
 "90090": "Elevação de joelhos na cadeira romana",
 "90091": "Gato-camelo",
 "90092": "Remada com apoio no peito com halteres",
 "90093": "Pronação e supinação de antebraço controlada",
 "90094": "Prancha de Copenhague",
 "90095": "Agachamento cossack",
 "90096": "Extensão de tríceps cruzado no cabo",
 "90097": "Dead bug com carga",
 "90098": "Suspensão passiva na barra",
 "90099": "Levantamento terra romeno em déficit com barra",
 "90100": "Levantamento terra em déficit",
 "90101": "Levantamento terra romeno em déficit com halteres",
 "90102": "Devil press com halteres",
 "90103": "Elevação de joelhos nas barras paralelas",
 "90104": "Clean e desenvolvimento com dois kettlebells",
 "90105": "Extensão de tronco com halter",
 "90106": "Levantamento terra romeno cruzado com halteres",
 "90107": "Abdominal declinado com halter atrás da cabeça",
 "90108": "Caminhada do fazendeiro com halteres",
 "90109": "Ponte de glúteos com pés elevados com halteres",
 "90110": "Elevação de quadril figura-quatro com calcanhares elevados e halter",
 "90111": "Agachamento frontal com halteres",
 "90112": "Avanço cruzado alternado goblet com halter",
 "90113": "Agachamento búlgaro goblet com halter",
 "90114": "Avanço à frente goblet com halter",
 "90115": "Avanço reverso goblet com halter",
 "90116": "Agachamento afundo goblet com halter",
 "90117": "Bom-dia com halteres",
 "90118": "Halo com halteres",
 "90119": "Elevação de quadril com calcanhares elevados com halteres",
 "90120": "Avanço lateral com halteres",
 "90121": "Crucifixo inverso deitado com halteres",
 "90122": "Flexão de joelhos com halter",
 "90123": "Supino bem inclinado com pegada neutra e halteres",
 "90124": "Agachamento com carga acima da cabeça com halteres",
 "90125": "Elevação lateral completa sentado com halteres",
 "90126": "Crucifixo inverso sentado com halteres",
 "90127": "Encolhimento de ombros sentado com halteres",
 "90128": "Prancha lateral com halteres",
 "90129": "Supino unilateral com halter",
 "90130": "Clean e desenvolvimento unilateral com halter",
 "90131": "Rosca Scott unilateral no banco inclinado com halter",
 "90132": "Desenvolvimento unilateral com pegada neutra e halter",
 "90133": "Elevação de quadril unilateral com halteres",
 "90134": "Abdominal completo com halteres",
 "90135": "Spinal jefferson rosca com halteres",
 "90136": "Subida no banco alto com halteres",
 "90137": "Caminhada com carga unilateral com halteres",
 "90138": "Agachamento sumô com halteres",
 "90139": "Superman com halteres",
 "90140": "Thruster com halteres",
 "90141": "Elevação de tibial anterior com halteres",
 "90142": "Levantamento turco com halteres",
 "90143": "Avanço caminhando com halteres",
 "90144": "Moinho com halteres",
 "90145": "Flexão de punhos com halteres",
 "90146": "Descida excêntrica de panturrilhas",
 "90147": "Flexão nórdica excêntrica assistida",
 "90148": "Prancha lateral no cotovelo",
 "90149": "Rosca Scott com barra W",
 "90150": "Remada alta com barra W",
 "90151": "Abdução de quadril em quatro apoios (hidrante)",
 "90152": "Barra fixa assistida com os pés",
 "90153": "Natação crawl",
 "90154": "Elevação de quadril sapo (frog pump)",
 "90155": "Mobilidade de quadril sapo (frog rock)",
 "90156": "Agachamento afundo com pé da frente elevado",
 "90157": "Prancha frontal nos cotovelos",
 "90158": "Coice de glúteo na máquina",
 "90159": "Bom-dia com peso corporal",
 "90160": "Mobilidade de flexores de quadril sem ajoelhado",
 "90161": "Remada iso-lateral na máquina",
 "90162": "Remada alta unilateral na máquina",
 "90163": "Remada iso-lateral unilateral na máquina",
 "90164": "Flexão de joelhos deitado com haltere entre os pés",
 "90165": "Prancha frontal nas mãos",
 "90166": "Hang clean com barra",
 "90167": "Hang power clean com barra",
 "90168": "Arranco suspenso com barra",
 "90169": "Caminhada nos calcanhares e nas pontas dos pés",
 "90170": "Agachamento frontal com calcanhares elevados com halteres",
 "90171": "Corrida com joelhos altos no lugar",
 "90172": "Caminhada em trilha",
 "90173": "Subidas de ladeira de bicicleta repetidas",
 "90174": "Círculos de quadril",
 "90175": "Dobradiça de quadril (educativo)",
 "90176": "Hollow body (isometria)",
 "90177": "Crucifixo inclinado com rotação e halteres",
 "90178": "Avanço cruzado alternado com kettlebell",
 "90179": "Agachamento búlgaro assistido com kettlebell",
 "90180": "Supino com kettlebell",
 "90181": "Elevação de panturrilhas com kettlebell",
 "90182": "Rosca direta com kettlebell",
 "90183": "Caminhada do fazendeiro com kettlebells",
 "90184": "Supino no chão com kettlebell",
 "90185": "Elevação frontal com kettlebell",
 "90186": "Rosca goblet com kettlebell",
 "90187": "Remada gorila com kettlebells",
 "90188": "Halo com kettlebell",
 "90189": "Elevação de quadril com kettlebell",
 "90190": "Supino inclinado com kettlebell",
 "90191": "Push press com kettlebell",
 "90192": "Levantamento terra romeno com kettlebell",
 "90193": "Encolhimento de ombros com kettlebell",
 "90194": "Flexão de coluna Jefferson com kettlebell",
 "90195": "Caminhada com carga unilateral com kettlebell",
 "90196": "Levantamento terra sumô com kettlebell",
 "90197": "Levantamento turco com kettlebell",
 "90198": "Avanço caminhando com kettlebells",
 "90199": "Levantamento terra romeno em base kickstand com halteres",
 "90200": "L-sit nas barras paralelas",
 "90201": "Desenvolvimento landmine",
 "90202": "Remada cavalinho landmine",
 "90203": "Elevação lateral inclinada no cabo",
 "90204": "Elevação lateral unilateral inclinada com apoio e halter",
 "90205": "Balanço de perna frente-trás",
 "90206": "Supino unilateral inclinado na máquina",
 "90207": "Puxada alta aberta na máquina",
 "90208": "Supino deitado na máquina de anilhas",
 "90209": "Levantamento terra romeno na máquina de anilhas",
 "90210": "Extensão de punho excêntrica com carga",
 "90211": "Flexão de punho excêntrica com carga",
 "90212": "Avanço com salto alternado (lunge sprint)",
 "90213": "Elevação lateral unilateral deitado com halter",
 "90214": "Extensão de tronco a 45° no banco romano",
 "90215": "Tríceps na polia com barra V",
 "90216": "Face pull com corda no cabo",
 "90217": "Agachamento sissy goblet na máquina",
 "90218": "Elevação de quadril na máquina",
 "90219": "Leg press horizontal",
 "90220": "Remada com pegada supinada na máquina",
 "90221": "Man maker com halteres",
 "90222": "Remada Meadows com barra",
 "90223": "Arremesso de medicine ball",
 "90224": "Puxada alta com pegada fechada no cabo",
 "90225": "Flexão de pescoço",
 "90226": "Extensão de pescoço",
 "90227": "Flexão nórdica",
 "90228": "Rotação torácica livro aberto",
 "90229": "Isometria com carga acima da cabeça",
 "90230": "Isometria de suporte nas barras paralelas",
 "90231": "Agachamento pêndulo (V-squat)",
 "90232": "Flexão de braços pike",
 "90233": "Sereia do pilates",
 "90234": "Avanço à frente com anilha",
 "90235": "Pinça com anilhas",
 "90236": "Saltitos pogo",
 "90237": "Abdominal completo com carga acima da cabeça",
 "90238": "Extensão de coluna de bruços (cobra)",
 "90239": "Elevação Y-T de bruços",
 "90240": "Agachamento goblet com abertura de quadril",
 "90241": "Push jerk com barra",
 "90242": "Extensão de quadril com joelho flexionado em quatro apoios",
 "90243": "Rotação torácica em quatro apoios",
 "90244": "Supino com pegada invertida com barra",
 "90245": "Agachamento hack invertido na máquina",
 "90246": "Levantamento terra romeno com varredura de posteriores",
 "90247": "Remo ergômetro",
 "90248": "Remada selo com barra",
 "90249": "Retração cervical sentado",
 "90250": "Flexão lateral de pescoço sentado (isometria)",
 "90251": "Rolamento de ombros e retração escapular sentado",
 "90252": "Extensão torácica e abertura de peito sentado",
 "90253": "Alongamento de extensores de punho sentado",
 "90254": "Alongamento de flexores de punho sentado",
 "90255": "Rotação de tronco na máquina",
 "90256": "Boxe sombra",
 "90257": "Prancha lateral com elevação lateral",
 "90258": "Crucifixo unilateral no cabo",
 "90259": "Desenvolvimento unilateral landmine",
 "90260": "Remada unilateral landmine",
 "90261": "Extensão de tríceps unilateral acima da cabeça no cabo",
 "90262": "Extensão de tríceps unilateral com halter",
 "90263": "Extensão de tronco em base B",
 "90264": "Equilíbrio em uma perna",
 "90265": "Equilíbrio em uma perna com alcance",
 "90266": "Agachamento unilateral com barra no caixote baixo",
 "90267": "Salto unilateral em deslocamento",
 "90268": "Elevação de quadril unilateral",
 "90269": "Salto unilateral no lugar",
 "90270": "Levantamento terra romeno unilateral em déficit com halter",
 "90271": "Descida do banco unilateral",
 "90272": "Levantamento terra romeno unilateral",
 "90273": "Puxada de trenó",
 "90274": "Empurrão de trenó",
 "90275": "Deslize de adutor com slider",
 "90276": "Flexão de joelho unilateral com slider",
 "90277": "Elevação de panturrilhas no Smith",
 "90278": "Desenvolvimento unilateral sentado de lado no Smith",
 "90279": "Encolhimento de ombros em pé no Smith",
 "90280": "Levantamento terra romeno sumô no Smith",
 "90281": "Aterrissagem rápida (snap down)",
 "90282": "Levantamento terra com pegada de arranco",
 "90283": "Puxada alta com pegada de arranco",
 "90284": "Rosca spider com halteres",
 "90285": "Alongamento do Homem-Aranha",
 "90286": "Arremesso split jerk com barra",
 "90287": "Agachamento afundo isométrico",
 "90288": "Agachamento com extensão (squat thrust)",
 "90289": "Agachamento com elevação de panturrilhas",
 "90290": "Flexão de braços com pés elevados na bola suíça",
 "90291": "Flexão de joelhos na bola suíça",
 "90292": "Lenhador de cima para baixo no cabo",
 "90293": "Encolhimento de ombros na máquina de panturrilhas",
 "90294": "Desenvolvimento em pé com pegada neutra com halteres",
 "90295": "Alongamento de abertura de ombros na parede",
 "90296": "Subida no banco com elevação de joelho",
 "90297": "Remada deitado no banco com barra reta",
 "90298": "Superman",
 "90299": "Dobradiça de quadril assistida em suspensão",
 "90300": "Agachamento com salto assistido em suspensão",
 "90301": "Avanço lateral assistido em suspensão",
 "90302": "Avanço reverso assistido em suspensão",
 "90303": "Hinge unilateral assistido em suspensão",
 "90304": "Agachamento unilateral assistido em suspensão",
 "90305": "Flexão atômica em suspensão",
 "90306": "Rosca direta em suspensão",
 "90307": "Body saw em suspensão",
 "90308": "Burpee em suspensão",
 "90309": "Crucifixo em suspensão",
 "90310": "Supino em suspensão",
 "90311": "Alongamento de peito em suspensão",
 "90312": "Flexão relógio em suspensão",
 "90313": "Avanço cruzado de equilíbrio em suspensão",
 "90314": "Face pull em suspensão",
 "90315": "Flexão de braços com pés elevados em suspensão",
 "90316": "Alongamento de flexores de quadril sem ajoelhado em suspensão",
 "90317": "Flexão de joelhos em suspensão",
 "90318": "Alongamento de posteriores de coxa em suspensão",
 "90319": "Prancha alta em suspensão",
 "90320": "Elevação de quadril em suspensão",
 "90321": "Elevação em I em suspensão",
 "90322": "Rosca em suspensão com corpo inclinado",
 "90323": "Desenvolvimento invertido em suspensão",
 "90324": "Joelhos ao peito em suspensão",
 "90325": "Rollout ajoelhado em suspensão",
 "90326": "Extensão de tríceps ajoelhado em suspensão",
 "90327": "Avanço em suspensão",
 "90328": "Escalador em suspensão",
 "90329": "Pike em suspensão",
 "90330": "Remada com rotação em suspensão (power pull)",
 "90331": "Rotação resistida em suspensão",
 "90332": "Rosca invertida (pronada) em suspensão",
 "90333": "Espantalho de ombros em suspensão",
 "90334": "Prancha lateral em suspensão",
 "90335": "Rosca direta unilateral em suspensão",
 "90336": "Supino unilateral em suspensão",
 "90337": "Remada unilateral em suspensão",
 "90338": "Supino em uma perna em suspensão",
 "90339": "Crucifixo alternado em suspensão",
 "90340": "Saída de velocista em suspensão",
 "90341": "Agachamento em suspensão",
 "90342": "Agachamento com remada em suspensão",
 "90343": "Extensão de tríceps em pé em suspensão",
 "90344": "Crucifixo em T em suspensão",
 "90345": "Crucifixo em W em suspensão",
 "90346": "Elevação em Y em suspensão",
 "90347": "Natação só pernada",
 "90348": "Natação só braçada",
 "90349": "Extensão torácica no rolo de espuma",
 "90350": "Elevação de tibial anterior",
 "90351": "Pés na barra",
 "90352": "Suspensão com toalha",
 "90353": "Rosca isométrica com toalha",
 "90354": "Flexão de joelhos deslizando com toalha",
 "90355": "Caminhada com carga com barra hexagonal",
 "90356": "Encolhimento de ombros com barra hexagonal",
 "90357": "Salto com joelhos ao peito",
 "90358": "Remada com pegada supinada com barra",
 "90359": "Abdominal em V",
 "90360": "VersaClimber",
 "90361": "Salto vertical",
 "90362": "Caminhada abraçando os joelhos",
 "90363": "Avanço caminhando com rotação",
 "90364": "Wall ball",
 "90365": "Agachamento isométrico na parede",
 "90366": "Elevação de pernas estendidas com carga nas barras paralelas",
 "90367": "Flexão de braços inclinada aberta",
 "90368": "Rolo de punho",
 "90369": "Remada Yates com barra",
 "90370": "Desenvolvimento Z com barra",
 "90371": "Supino inclinado com halteres com apoio no peito"
})

// PT-BR instructions for the new exercises (the generated instruction pack
// only covers the source dataset).
export const PT_INSTRUCTIONS_EXTRA = Object.freeze({
 "90001": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o salto e execute a aterrissagem de duas pernas para uma de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90002": [
  "Posicione-se para a mobilidade de quadril 90/90 sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90003": [
  "Posicione-se para o alongamento de adutores e virilha sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90004": [
  "Prepare-se no elíptico arc trainer e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90005": [
  "Posicione-se para os círculos com os braços (frente e trás) sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90006": [
  "Prepare-se na bicicleta assault bike e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90007": [
  "Prepare-se para o agachamento pistol assistido com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90008": [
  "Prepare-se para a elevação de quadril em base B (staggered) com o peso do corpo e o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90009": [
  "Prepare-se para a rosca com mochila, com carga adicional e cotovelos bem junto ao corpo.",
  "Eleve a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90010": [
  "Prepare-se para a remada curvada com mochila, com carga adicional, pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90011": [
  "Prepare-se para a natação costas e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90012": [
  "Prepare-se para a rosca direta com faixa elástica, com os cotovelos bem junto ao corpo.",
  "Eleve a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90013": [
  "Prepare-se para a rotação externa de ombro com faixa elástica, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90014": [
  "Prepare-se para o bom-dia com faixa elástica, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90015": [
  "Prepare-se para o face pull alto com faixa elástica, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90016": [
  "Prepare-se para a abdução de quadril em pé com faixa elástica, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90017": [
  "Prepare-se para a puxada alta ajoelhada com faixa elástica, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90018": [
  "Prepare-se para a elevação lateral com faixa elástica, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90019": [
  "Prepare-se para a flexão de joelhos com faixa elástica, com a articulação trabalhada alinhada com a resistência.",
  "Execute toda a amplitude confortável, contraindo bem o músculo trabalhado.",
  "Faça uma breve pausa no final da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90020": [
  "Prepare-se para o pulôver com faixa elástica, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90021": [
  "Prepare-se para o levantamento terra romeno com faixa elástica, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90022": [
  "Prepare-se para a remada com faixa elástica, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90023": [
  "Prepare-se para a puxada alta sentada com faixa elástica, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90024": [
  "Posicione-se para a passagem de ombros com faixa elástica sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90025": [
  "Prepare-se para a elevação lateral unilateral com faixa elástica, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90026": [
  "Prepare-se para o coice de tríceps com faixa elástica, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90027": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o movimento e execute o lenhador com faixa elástica de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90028": [
  "Prepare-se para a concha com faixa elástica, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90029": [
  "Prepare-se para a elevação de tibial anterior excêntrica com faixa elástica, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90030": [
  "Prepare-se para o agachamento com barra e faixa elástica, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90031": [
  "Prepare-se para o encolhimento de ombros com barra atrás do corpo inclinado a 30°, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90032": [
  "Prepare-se para o agachamento no caixote com barra, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90033": [
  "Posicione-se com a barra e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o arremesso completo com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90034": [
  "Prepare-se para o supino no chão com barra, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90035": [
  "Prepare-se para a subida no banco com barra na frente e elevação de joelho, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90036": [
  "Prepare-se para o supino bem inclinado com barra, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90037": [
  "Posicione-se com a barra e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o arranco muscular com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90038": [
  "Posicione-se com a barra e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o arranco de potência com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90039": [
  "Posicione-se com a barra e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o arranco com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90040": [
  "Prepare-se para a flexão de coluna Jefferson com barra, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90041": [
  "Prepare-se para a subida no banco com barra e elevação de joelho, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90042": [
  "Prepare-se para o levantamento terra stiff com barra, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90043": [
  "Prepare-se para o avanço caminhando com barra, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90044": [
  "Prepare-se para a rosca bayesiana no cabo, com os cotovelos bem junto ao corpo.",
  "Eleve a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90045": [
  "Prepare-se para o agachamento com cinto (belt squat) na máquina, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90046": [
  "Prepare-se para o dragon flag no banco com o peso do corpo e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar dentro da amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle ao início e repita."
 ],
 "90047": [
  "Prepare-se para a elevação de panturrilhas com joelhos flexionados (sóleo) com o peso do corpo, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90048": [
  "Prepare-se para o bird dog (perdigueiro) com o peso do corpo e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar dentro da amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle ao início e repita."
 ],
 "90049": [
  "Prepare-se para o avanço lateral alternado com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90050": [
  "Prepare-se para o agachamento no caixote com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90051": [
  "Prepare-se para o levantamento terra com peso corporal, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90052": [
  "Prepare-se para o avanço reverso em déficit com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90053": [
  "Prepare-se para a abdução de quadril em pé com o peso do corpo e o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90054": [
  "Prepare-se para o avanço reverso com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90055": [
  "Prepare-se para a flexão de coluna Jefferson com o peso do corpo, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90056": [
  "Prepare-se para o agachamento livre com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90057": [
  "Posicione-se para o agachamento com toque nos pés (squat to stand) sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90058": [
  "Prepare-se para a subida no banco com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90059": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o salto e execute os saltos alternados em deslocamento (bounds) de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90060": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o salto e execute o salto no caixote de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90061": [
  "Prepare-se para a natação peito e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90062": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o salto e execute o salto horizontal de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90063": [
  "Posicione-se para a passagem de ombros com bastão sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90064": [
  "Prepare-se para o agachamento búlgaro com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90065": [
  "Prepare-se para a natação borboleta e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90066": [
  "Prepare-se para o encolhimento de ombros inclinado a 30° no cabo, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90067": [
  "Prepare-se para o face pull com barra no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90068": [
  "Prepare-se para o crucifixo deitado no banco no cabo, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90069": [
  "Prepare-se para o coice de glúteo com perna estendida no banco no cabo, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90070": [
  "Prepare-se para o supino em pé no cabo, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90071": [
  "Prepare-se para o crucifixo de cima para baixo no cabo, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90072": [
  "Prepare-se para a abdução de quadril em pé no cabo, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90073": [
  "Prepare-se para o desenvolvimento no cabo, com a polia na altura dos ombros e o abdômen/core contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura dos ombros e repita."
 ],
 "90074": [
  "Prepare-se para a extensão de tríceps acima da cabeça com barra reta no cabo e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a subida quanto a descida, sem usar impulso.",
  "Volte ao início e repita pelo número de repetições ou tempo prescrito."
 ],
 "90075": [
  "Prepare-se para a extensão de tríceps acima da cabeça no cabo, com os braços fixos na posição.",
  "Estenda totalmente os cotovelos contraindo os tríceps, sem mover os ombros.",
  "Faça uma breve pausa na extensão completa e depois volte devagar à posição alongada.",
  "Repita pelo número de repetições prescrito."
 ],
 "90076": [
  "Prepare-se para a pressão Pallof no cabo e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar dentro da amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle ao início e repita."
 ],
 "90077": [
  "Prepare-se para o face pull ajoelhado com corda no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90078": [
  "Prepare-se para o pulôver com corda no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90079": [
  "Prepare-se para a remada alta com corda no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90080": [
  "Prepare-se para o face pull sentado com corda no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90081": [
  "Prepare-se para a remada alta unilateral no cabo com apoio no banco, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90082": [
  "Prepare-se para a remada unilateral com pegada neutra no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90083": [
  "Prepare-se para a remada unilateral para deltoide posterior no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90084": [
  "Prepare-se para a remada unilateral supinada no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90085": [
  "Prepare-se para a flexão de joelho unilateral deitado no cabo, com a articulação trabalhada alinhada com a resistência.",
  "Execute toda a amplitude confortável, contraindo bem o músculo trabalhado.",
  "Faça uma breve pausa no final da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90086": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o movimento e execute o lenhador de baixo para cima no cabo de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90087": [
  "Prepare-se para o supino unilateral em pé no cabo, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90088": [
  "Prepare-se para a remada com supinação no cabo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90089": [
  "Fique em pé, com os pés afastados na largura do quadril, e contraia o abdômen/core.",
  "Flexione o quadril e os joelhos para preparar o movimento e execute o lenhador no cabo de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90090": [
  "Prepare-se para a elevação de joelhos na cadeira romana com o peso do corpo, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90091": [
  "Posicione-se para o gato-camelo sem forçar a amplitude.",
  "Avance aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente dentro da amplitude, como mostrado.",
  "Volte ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90092": [
  "Prepare-se para a remada com apoio no peito com halteres, com pegada firme e peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, juntando as escápulas.",
  "Faça uma breve pausa no final da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90093": [
  "Prepare-se para a pronação e supinação de antebraço controlada com o peso do corpo e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a subida quanto a descida, sem usar impulso.",
  "Volte ao início e repita pelo número de repetições ou tempo prescrito."
 ],
 "90094": [
  "Posicione-se na prancha de Copenhague, com o abdômen/core contraído e as articulações alinhadas.",
  "Mantenha a posição imóvel, respirando de forma constante, sem deixar o quadril cair nem girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90095": [
  "Prepare-se para o agachamento cossack com o peso do corpo, pés bem apoiados e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90096": [
  "Prepare-se para a extensão de tríceps cruzado no cabo, com os braços fixos na posição.",
  "Estenda totalmente os cotovelos contraindo os tríceps, sem mover os ombros.",
  "Faça uma breve pausa na extensão completa e depois volte devagar à posição alongada.",
  "Repita pelo número de repetições prescrito."
 ],
 "90097": [
  "Prepare-se para o dead bug com carga, com carga adicional, e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar dentro da amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle ao início e repita."
 ],
 "90098": [
  "Posicione-se na suspensão passiva na barra, com o abdômen/core contraído e as articulações alinhadas.",
  "Mantenha a posição imóvel, respirando de forma constante, sem deixar o quadril cair nem girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90099": [
  "Prepare-se para o levantamento terra romeno em déficit com barra, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90100": [
  "Prepare-se para o levantamento terra em déficit com barra, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90101": [
  "Prepare-se para o levantamento terra romeno em déficit com halteres, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90102": [
  "Posicione-se com os halteres e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o devil press, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90103": [
  "Prepare-se para a elevação de joelhos nas barras paralelas com o peso do corpo, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90104": [
  "Posicione-se com os kettlebells e contraia o abdômen/core, com as costas retas e o quadril flexionado, pronto para o movimento.",
  "Empurre o chão de forma explosiva para executar o clean e desenvolvimento com dois kettlebells, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90105": [
  "Prepare-se para a extensão de tronco com halter, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90106": [
  "Prepare-se para o levantamento terra romeno cruzado com halteres, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90107": [
  "Prepare-se para o abdominal declinado com halter atrás da cabeça e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no final, em vez de parar de repente."
 ],
 "90108": [
  "Pegue os halteres com pegada firme e fique em pé, com os ombros para baixo.",
  "Caminhe com passos curtos e controlados, mantendo o tronco ereto e as costelas para baixo.",
  "Não incline o corpo para longe nem em direção à carga; mantenha o ritmo constante.",
  "Coloque a carga no chão com controle ao final do tempo prescrito."
 ],
 "90109": [
  "Prepare-se para a ponte de glúteos com pés elevados com halteres, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90110": [
  "Prepare-se para a elevação de quadril figura-quatro com calcanhares elevados e halter, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90111": [
  "Prepare-se para o agachamento frontal com halteres, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90112": [
  "Prepare-se para o avanço cruzado alternado goblet com halter, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90113": [
  "Prepare-se para o agachamento búlgaro goblet com halter, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90114": [
  "Prepare-se para o avanço à frente goblet com halter, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90115": [
  "Prepare-se para o avanço reverso goblet com halter, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90116": [
  "Prepare-se para o agachamento afundo goblet com halter, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90117": [
  "Prepare-se para o bom-dia com halteres, com os pés afastados na largura do quadril e o abdômen/core contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem bem tensionados e as costas ainda retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90118": [
  "Prepare-se para o halo com halteres, com a postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Faça uma breve pausa no topo, sem encolher os ombros nem inclinar o corpo para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90119": [
  "Prepare-se para a elevação de quadril com calcanhares elevados com halteres, com o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no final da amplitude e faça uma breve pausa.",
  "Volte devagar ao início sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90120": [
  "Prepare-se para o avanço lateral com halteres, com os pés bem apoiados e o abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90121": [
  "Prepare-se para o crucifixo inverso deitado com halteres, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90122": [
  "Prepare-se para a flexão de joelhos com halter, com a articulação trabalhada alinhada com a resistência.",
  "Execute toda a amplitude confortável, contraindo bem o músculo trabalhado.",
  "Faça uma breve pausa no final da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90123": [
  "Prepare-se para o supino bem inclinado com pegada neutra e halteres, com as escápulas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, e depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90124": [
  "Posicione-se para o agachamento com carga acima da cabeça com halteres, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90125": [
  "Posicione-se para a elevação lateral completa sentado com halteres, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90126": [
  "Posicione-se para o crucifixo inverso sentado com halteres, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90127": [
  "Posicione-se para o encolhimento de ombros sentado com halteres, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90128": [
  "Posicione-se na posição da prancha lateral com halteres, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90129": [
  "Posicione-se para o supino unilateral com halter, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90130": [
  "Posicione-se com os halteres e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o clean e desenvolvimento unilateral com halter, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90131": [
  "Posicione-se para a rosca Scott unilateral no banco inclinado com halter, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90132": [
  "Posicione-se para o desenvolvimento unilateral com pegada neutra e halter, com o halter na altura do ombro e o abdômen contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura dos ombros e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90133": [
  "Posicione-se para a elevação de quadril unilateral com halteres, com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90134": [
  "Posicione-se para o abdominal completo com halteres e contraia o abdômen antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle à posição inicial e repita."
 ],
 "90135": [
  "Posicione-se para a flexão de coluna Jefferson com halteres, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90136": [
  "Posicione-se para a subida no banco alto com halteres, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90137": [
  "Pegue os halteres com pegada firme e fique em pé, com os ombros para baixo.",
  "Caminhe com passos curtos e controlados, mantendo o tronco ereto e as costelas para baixo.",
  "Não se incline para longe nem em direção à carga; mantenha o ritmo constante.",
  "Apoie a carga no chão com controle ao fim do tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90138": [
  "Posicione-se para o agachamento sumô com halteres, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90139": [
  "Posicione-se para o Superman com halteres e contraia o abdômen antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle à posição inicial e repita."
 ],
 "90140": [
  "Posicione-se com os halteres e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o thruster com halteres, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90141": [
  "Posicione-se para a elevação de tibial anterior com halteres, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90142": [
  "Posicione-se para o levantamento turco com halteres, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90143": [
  "Posicione-se para o avanço caminhando com halteres, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90144": [
  "Posicione-se para o moinho com halteres, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90145": [
  "Posicione-se para a flexão de punhos com halteres, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90146": [
  "Posicione-se para a descida excêntrica de panturrilhas, com a articulação trabalhada alinhada à resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no fim da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90147": [
  "Posicione-se para a flexão nórdica excêntrica assistida, com a articulação trabalhada alinhada à resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no fim da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90148": [
  "Posicione-se na posição da prancha lateral no cotovelo, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90149": [
  "Posicione-se para a rosca Scott com barra W, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90150": [
  "Posicione-se para a remada alta com barra W, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90151": [
  "Posicione-se para a abdução de quadril em quatro apoios (hidrante), com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90152": [
  "Posicione-se para a barra fixa assistida com os pés, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90153": [
  "Prepare-se para a natação crawl e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no fim, em vez de parar de repente."
 ],
 "90154": [
  "Posicione-se para a elevação de quadril sapo (frog pump), com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90155": [
  "Entre na posição inicial da mobilidade de quadril sapo (frog rock), sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90156": [
  "Posicione-se para o agachamento afundo com pé da frente elevado, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90157": [
  "Posicione-se na posição da prancha frontal nos cotovelos, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90158": [
  "Posicione-se para o coice de glúteo na máquina, com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90159": [
  "Posicione-se para o bom-dia com peso corporal, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90160": [
  "Entre na posição inicial da mobilidade dos flexores de quadril em posição semiajoelhada, sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90161": [
  "Posicione-se para a remada iso-lateral na máquina, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90162": [
  "Posicione-se para a remada alta unilateral na máquina, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90163": [
  "Posicione-se para a remada iso-lateral unilateral na máquina, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90164": [
  "Posicione-se para a flexão de joelhos deitado, com a articulação trabalhada alinhada à resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no fim da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90165": [
  "Posicione-se na posição da prancha frontal nas mãos, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90166": [
  "Posicione-se com a barra e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o hang clean com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90167": [
  "Posicione-se com a barra e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o hang power clean com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90168": [
  "Posicione-se com a barra e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o arranco suspenso com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90169": [
  "Posicione-se para a caminhada nos calcanhares e nas pontas dos pés e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90170": [
  "Posicione-se para o agachamento frontal com calcanhares elevados com halteres, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90171": [
  "Prepare-se para a corrida com joelhos altos no lugar e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no fim, em vez de parar de repente."
 ],
 "90172": [
  "Prepare-se para a caminhada em trilha e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no fim, em vez de parar de repente."
 ],
 "90173": [
  "Prepare-se para as subidas de ladeira repetidas e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com a postura ereta e os ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo aos poucos no fim, em vez de parar de repente."
 ],
 "90174": [
  "Entre na posição inicial dos círculos de quadril, sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90175": [
  "Posicione-se para a dobradiça de quadril (educativo), com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90176": [
  "Posicione-se na posição do hollow body (isometria), com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90177": [
  "Posicione-se para o crucifixo inclinado com rotação e halteres, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90178": [
  "Posicione-se para o avanço cruzado alternado com kettlebell, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90179": [
  "Posicione-se para o agachamento búlgaro assistido com kettlebell, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90180": [
  "Posicione-se para o supino com kettlebell, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90181": [
  "Posicione-se para a elevação de panturrilhas com kettlebell, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90182": [
  "Posicione-se para a rosca direta com kettlebell, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90183": [
  "Pegue os kettlebells com pegada firme e fique em pé, com os ombros para baixo.",
  "Caminhe com passos curtos e controlados, mantendo o tronco ereto e as costelas para baixo.",
  "Não se incline para longe nem em direção à carga; mantenha o ritmo constante.",
  "Apoie a carga no chão com controle ao fim do tempo prescrito."
 ],
 "90184": [
  "Posicione-se para o supino no chão com kettlebell, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90185": [
  "Posicione-se para a elevação frontal com kettlebell, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90186": [
  "Posicione-se para a rosca goblet com kettlebell, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90187": [
  "Posicione-se para a remada gorila com kettlebells, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90188": [
  "Posicione-se para o halo com kettlebell, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90189": [
  "Posicione-se para a elevação de quadril com kettlebell, com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90190": [
  "Posicione-se para o supino inclinado com kettlebell, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90191": [
  "Posicione-se com os kettlebells e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o push press com kettlebell, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90192": [
  "Posicione-se para o levantamento terra romeno com kettlebell, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90193": [
  "Posicione-se para o encolhimento de ombros com kettlebell, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90194": [
  "Posicione-se para a flexão de coluna Jefferson com kettlebell, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90195": [
  "Pegue os kettlebells com pegada firme e fique em pé, com os ombros para baixo.",
  "Caminhe com passos curtos e controlados, mantendo o tronco ereto e as costelas para baixo.",
  "Não se incline para longe nem em direção à carga; mantenha o ritmo constante.",
  "Apoie a carga no chão com controle ao fim do tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90196": [
  "Posicione-se para o levantamento terra sumô com kettlebell, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90197": [
  "Posicione-se para o levantamento turco com kettlebell, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90198": [
  "Posicione-se para o avanço caminhando com kettlebells, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90199": [
  "Posicione-se para o levantamento terra romeno em base kickstand com halteres, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90200": [
  "Posicione-se na posição do L-sit nas barras paralelas, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90201": [
  "Posicione-se para o desenvolvimento landmine com a barra na altura dos ombros e o abdômen contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura dos ombros e repita."
 ],
 "90202": [
  "Posicione-se para a remada cavalinho landmine com a barra, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90203": [
  "Posicione-se para a elevação lateral inclinada no cabo, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90204": [
  "Posicione-se para a elevação lateral unilateral inclinada com apoio e halter, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90205": [
  "Entre na posição inicial do balanço de perna frente-trás, sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90206": [
  "Posicione-se para o supino unilateral inclinado na máquina, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90207": [
  "Posicione-se para a puxada alta aberta na máquina, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90208": [
  "Posicione-se para o supino deitado na máquina de anilhas, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90209": [
  "Posicione-se para o levantamento terra romeno na máquina de anilhas, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90210": [
  "Posicione-se para a extensão de punho excêntrica com carga e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90211": [
  "Posicione-se para a flexão de punho excêntrica com carga e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90212": [
  "Fique em pé, com os pés aproximadamente na largura do quadril, e contraia o abdômen.",
  "Flexione o quadril e os joelhos para carregar o movimento e execute o avanço com salto alternado (lunge sprint) de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás, para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90213": [
  "Posicione-se para a elevação lateral unilateral deitado com halter, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90214": [
  "Posicione-se para a extensão de tronco a 45° no banco romano, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90215": [
  "Posicione-se para o tríceps na polia com barra V e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90216": [
  "Posicione-se para o face pull com corda no cabo, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90217": [
  "Posicione-se para o agachamento sissy goblet na máquina, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90218": [
  "Posicione-se para a elevação de quadril na máquina, com o abdômen contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar estável.",
  "Contraia bem o glúteo no fim da amplitude e pause brevemente.",
  "Volte devagar à posição inicial, sem perder a tensão.",
  "Repita pelo número de repetições prescrito."
 ],
 "90219": [
  "Posicione-se para o leg press horizontal na máquina, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90220": [
  "Posicione-se para a remada com pegada supinada na máquina, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90221": [
  "Posicione-se com os halteres e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o man maker com halteres, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90222": [
  "Posicione-se para a remada Meadows com barra, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90223": [
  "Posicione-se com a medicine ball e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o arremesso de medicine ball, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90224": [
  "Posicione-se para a puxada alta com pegada fechada no cabo, com pegada firme e o peito erguido.",
  "Puxe levando os cotovelos para baixo e para trás, aproximando as escápulas.",
  "Pause brevemente no fim da puxada, sem encolher os ombros nem balançar o corpo.",
  "Volte devagar, com controle, até o alongamento completo e repita."
 ],
 "90225": [
  "Posicione-se para a flexão de pescoço, com os cotovelos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90226": [
  "Posicione-se para a extensão de pescoço e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90227": [
  "Posicione-se para a flexão nórdica, com a articulação trabalhada alinhada à resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no fim da amplitude.",
  "Volte devagar, sem deixar a carga cair, e repita."
 ],
 "90228": [
  "Entre na posição inicial da rotação torácica livro aberto, sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90229": [
  "Posicione-se na posição da isometria com carga acima da cabeça, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90230": [
  "Posicione-se na posição da isometria de suporte nas barras paralelas, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90231": [
  "Posicione-se para o agachamento pêndulo (V-squat), com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90232": [
  "Posicione-se para a flexão de braços pike, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90233": [
  "Posicione-se para a sereia do pilates e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90234": [
  "Posicione-se para o avanço à frente com anilha, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90235": [
  "Posicione-se na posição da pinça com anilhas, com o abdômen contraído e as articulações alinhadas.",
  "Mantenha a posição firme, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90236": [
  "Fique em pé, com os pés aproximadamente na largura do quadril, e contraia o abdômen.",
  "Flexione o quadril e os joelhos para carregar o movimento e execute os saltitos pogo de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás, para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, sem pressa.",
  "Interrompa a série se a qualidade da aterrissagem cair."
 ],
 "90237": [
  "Posicione-se para o abdominal completo com carga acima da cabeça e contraia o abdômen antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle à posição inicial e repita."
 ],
 "90238": [
  "Entre na posição inicial da extensão de coluna de bruços (cobra), sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90239": [
  "Posicione-se para a elevação Y-T de bruços, com a postura ereta e o abdômen contraído.",
  "Mova a carga pelo trajeto mostrado, guiando o movimento com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar o corpo para o lado.",
  "Desça devagar, com controle, e repita."
 ],
 "90240": [
  "Entre na posição inicial do agachamento goblet com abertura de quadril, sem forçar a amplitude.",
  "Entre aos poucos na posição de alongamento ou mobilidade até sentir uma leve tensão, nunca dor.",
  "Respire devagar e mantenha a posição ou mova-se suavemente pela amplitude mostrada.",
  "Volte à posição inicial com controle e repita do outro lado, quando aplicável."
 ],
 "90241": [
  "Posicione-se com a barra e contraia o abdômen, mantendo as costas retas e o quadril flexionado.",
  "Empurre o chão de forma explosiva para executar o push jerk com barra, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou com a carga acima da cabeça, com as articulações bem estendidas e o equilíbrio controlado.",
  "Desça a carga com controle, reposicione-se e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90242": [
  "Posicione-se para a extensão de quadril com joelho flexionado em quatro apoios e contraia o abdômen.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle as fases de subida e descida, sem usar impulso.",
  "Volte à posição inicial e repita pelo número de repetições ou pelo tempo prescrito."
 ],
 "90243": [
  "Posicione-se para a rotação torácica em quatro apoios e contraia o abdômen antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, soltando o ar ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance o corpo.",
  "Volte com controle à posição inicial e repita."
 ],
 "90244": [
  "Posicione-se para o supino com pegada invertida com barra, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peitoral, com os cotovelos em um ângulo confortável.",
  "Empurre de volta para cima em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peitoral contraído; depois, repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90245": [
  "Posicione-se para o agachamento hack invertido na máquina, com os pés firmes no chão e o abdômen contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Desça até a profundidade mostrada, mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelo número de repetições prescrito."
 ],
 "90246": [
  "Posicione-se para o levantamento terra romeno com varredura de posteriores, com os pés na largura do quadril e o abdômen contraído.",
  "Empurre o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem sob tensão e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar em pé, contraindo os glúteos sem inclinar o tronco para trás.",
  "Repita pelo número de repetições prescrito."
 ],
 "90247": [
  "Prepare-se para o remo ergômetro e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com postura ereta e ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo gradualmente no final, em vez de parar de repente."
 ],
 "90248": [
  "Posicione-se para a remada selo com barra, com pegada firme e peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90249": [
  "Entre na posição inicial da retração cervical sentado, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90250": [
  "Posicione-se para a flexão lateral de pescoço sentado (isometria), com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90251": [
  "Entre na posição inicial do rolamento de ombros e retração escapular sentado, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90252": [
  "Entre na posição inicial da extensão torácica e abertura de peito sentado, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90253": [
  "Entre na posição inicial do alongamento de extensores de punho sentado, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90254": [
  "Entre na posição inicial do alongamento de flexores de punho sentado, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90255": [
  "Posicione-se na máquina de rotação de tronco e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, expirando ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance.",
  "Retorne com controle ao início e repita."
 ],
 "90256": [
  "Prepare-se para o boxe sombra e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com postura ereta e ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo gradualmente no final, em vez de parar de repente."
 ],
 "90257": [
  "Posicione-se para a prancha lateral com elevação lateral, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90258": [
  "Posicione-se para o crucifixo unilateral no cabo, na polia, com as escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90259": [
  "Posicione-se para o desenvolvimento unilateral landmine, com a barra na altura do ombro e o abdômen/core contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura do ombro e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90260": [
  "Posicione-se para a remada unilateral landmine, com a barra e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90261": [
  "Posicione-se para a extensão de tríceps unilateral acima da cabeça no cabo, na polia, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90262": [
  "Posicione-se para a extensão de tríceps unilateral com halteres, com os braços fixos na posição.",
  "Estenda os cotovelos por completo contraindo os tríceps, sem mover os ombros.",
  "Pause brevemente na extensão total e retorne devagar à posição alongada.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90263": [
  "Posicione-se para a extensão de tronco em base B, com o peso do corpo, pés na largura do quadril e abdômen/core contraído.",
  "Leve o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem carregados e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar ereto, contraindo os glúteos sem inclinar para trás.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90264": [
  "Posicione-se para o equilíbrio em uma perna, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90265": [
  "Posicione-se para o equilíbrio em uma perna com alcance, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90266": [
  "Posicione-se para o agachamento unilateral com barra no caixote baixo, com a barra, pés firmes no chão e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90267": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o salto unilateral em deslocamento de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90268": [
  "Posicione-se para a elevação de quadril unilateral, com o peso do corpo e o abdômen/core contraído.",
  "Mova-se a partir do quadril, mantendo a pelve nivelada e a lombar quieta.",
  "Contraia bem o glúteo no final da amplitude, com uma breve pausa.",
  "Retorne devagar ao início sem perder a tensão.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90269": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o salto unilateral no lugar de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90270": [
  "Posicione-se para o levantamento terra romeno unilateral em déficit, com kettlebells, pés na largura do quadril e abdômen/core contraído.",
  "Leve o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem carregados e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar ereto, contraindo os glúteos sem inclinar para trás.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90271": [
  "Posicione-se para a descida do banco unilateral, com o peso do corpo, pés firmes no chão e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90272": [
  "Posicione-se para o levantamento terra romeno unilateral, com o peso do corpo, pés na largura do quadril e abdômen/core contraído.",
  "Leve o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem carregados e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar ereto, contraindo os glúteos sem inclinar para trás.",
  "Repita pelas repetições prescritas. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90273": [
  "Posicione-se para a puxada de trenó, com o trenó, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito."
 ],
 "90274": [
  "Posicione-se para o empurrão/puxada de trenó, com o trenó, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito."
 ],
 "90275": [
  "Posicione-se para o deslize de adutor com slider, com o peso do corpo, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito."
 ],
 "90276": [
  "Posicione-se para a flexão de joelho unilateral com slider, com o peso do corpo e a articulação trabalhada alinhada com a resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no final da amplitude.",
  "Retorne devagar, sem deixar a carga cair, e repita."
 ],
 "90277": [
  "Posicione-se para a elevação de panturrilhas no Smith, no aparelho Smith, com postura ereta e o corpo firme.",
  "Mova a carga pelo trajeto mostrado, liderando com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90278": [
  "Posicione-se para o desenvolvimento unilateral sentado de lado no Smith, com o aparelho Smith na altura do ombro e o abdômen/core contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura do ombro e repita. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90279": [
  "Posicione-se para o encolhimento de ombros em pé no Smith, no aparelho Smith, com postura ereta e o corpo firme.",
  "Mova a carga pelo trajeto mostrado, liderando com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90280": [
  "Posicione-se para o levantamento terra romeno sumô no Smith, no aparelho Smith, pés na largura do quadril e abdômen/core contraído.",
  "Leve o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem carregados e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar ereto, contraindo os glúteos sem inclinar para trás.",
  "Repita pelas repetições prescritas."
 ],
 "90281": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute a aterrissagem rápida (snap down) de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair."
 ],
 "90282": [
  "Posicione-se para o levantamento terra com pegada de arranco, com a barra, pés na largura do quadril e abdômen/core contraído.",
  "Leve o quadril para trás, com as costas retas e os joelhos levemente flexionados, mantendo a carga perto das pernas.",
  "Pare quando os posteriores de coxa estiverem carregados e as costas ainda estiverem retas.",
  "Empurre o quadril para a frente até ficar ereto, contraindo os glúteos sem inclinar para trás.",
  "Repita pelas repetições prescritas."
 ],
 "90283": [
  "Posicione-se para a puxada alta com pegada de arranco, com a barra, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito."
 ],
 "90284": [
  "Posicione-se para a rosca spider com halteres, com os cotovelos fixos junto ao corpo.",
  "Suba a carga flexionando os cotovelos, sem balançar o tronco.",
  "Contraia os bíceps no topo, com os punhos retos.",
  "Desça devagar até a extensão completa e repita."
 ],
 "90285": [
  "Entre na posição inicial do alongamento do Homem-Aranha, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90286": [
  "Posicione-se com a barra e contraia o abdômen/core, com as costas retas e o quadril carregado.",
  "Empurre o chão de forma explosiva para executar o arremesso split jerk, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações travadas e o equilíbrio controlado.",
  "Desça a carga com controle, reajuste a posição e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90287": [
  "Posicione-se para o agachamento afundo isométrico, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90288": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o agachamento com extensão (squat thrust) de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair."
 ],
 "90289": [
  "Posicione-se para o agachamento com elevação de panturrilhas, com o peso do corpo, pés firmes no chão e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelas repetições prescritas."
 ],
 "90290": [
  "Posicione-se para a flexão de braços com pés elevados na bola suíça, com a bola suíça, escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90291": [
  "Posicione-se para a flexão de joelhos na bola suíça, com a bola suíça e a articulação trabalhada alinhada com a resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no final da amplitude.",
  "Retorne devagar, sem deixar a carga cair, e repita."
 ],
 "90292": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o lenhador de cima para baixo no cabo de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair."
 ],
 "90293": [
  "Posicione-se para o encolhimento de ombros na máquina de panturrilhas, na máquina, com postura ereta e o corpo firme.",
  "Mova a carga pelo trajeto mostrado, liderando com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90294": [
  "Posicione-se para o desenvolvimento em pé com pegada neutra com halteres, com os halteres na altura dos ombros e o abdômen/core contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura dos ombros e repita."
 ],
 "90295": [
  "Entre na posição inicial do alongamento de abertura de ombros na parede, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90296": [
  "Posicione-se para a subida no banco com elevação de joelho, com o peso do corpo, pés firmes no chão e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelas repetições prescritas."
 ],
 "90297": [
  "Posicione-se para a remada deitado no banco com barra reta, com o peso do corpo e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90298": [
  "Posicione-se para o superman, com o peso do corpo, e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, expirando ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance.",
  "Retorne com controle ao início e repita."
 ],
 "90299": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para dobradiça de quadril assistida em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute dobradiça de quadril assistida em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90300": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para agachamento com salto assistido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute agachamento com salto assistido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90301": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para avanço lateral assistido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute avanço lateral assistido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90302": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para avanço reverso assistido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute avanço reverso assistido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90303": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para hinge unilateral assistido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute hinge unilateral assistido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90304": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para agachamento unilateral assistido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute agachamento unilateral assistido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90305": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para flexão atômica em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute flexão atômica em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90306": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rosca direta em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rosca direta em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90307": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para body saw em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute body saw em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90308": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para burpee em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute burpee em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90309": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para crucifixo em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute crucifixo em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90310": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para supino em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute supino em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90311": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para alongamento de peito em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute alongamento de peito em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90312": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para flexão relógio em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute flexão relógio em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90313": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para avanço cruzado de equilíbrio em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute avanço cruzado de equilíbrio em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90314": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para face pull em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute face pull em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90315": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para flexão de braços com pés elevados em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute flexão de braços com pés elevados em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90316": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para alongamento de flexores de quadril sem ajoelhado em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute alongamento de flexores de quadril sem ajoelhado em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90317": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para flexão de joelhos em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute flexão de joelhos em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90318": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para alongamento de posteriores de coxa em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute alongamento de posteriores de coxa em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90319": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para prancha alta em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute prancha alta em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90320": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para elevação de quadril em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute elevação de quadril em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90321": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para elevação em I em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute elevação em I em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90322": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rosca em suspensão com corpo inclinado.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rosca em suspensão com corpo inclinado devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90323": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para desenvolvimento invertido em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute desenvolvimento invertido em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90324": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para joelhos ao peito em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute joelhos ao peito em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90325": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rollout ajoelhado em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rollout ajoelhado em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90326": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para extensão de tríceps ajoelhado em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute extensão de tríceps ajoelhado em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90327": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para avanço em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute avanço em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90328": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para escalador em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute escalador em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90329": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para pike em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute pike em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90330": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para remada com rotação em suspensão (power pull).",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute remada com rotação em suspensão (power pull) devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90331": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rotação resistida em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rotação resistida em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90332": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rosca invertida (pronada) em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rosca invertida (pronada) em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90333": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para espantalho de ombros em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute espantalho de ombros em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90334": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para prancha lateral em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute prancha lateral em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90335": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para rosca direta unilateral em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute rosca direta unilateral em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90336": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para supino unilateral em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute supino unilateral em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90337": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para remada unilateral em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute remada unilateral em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90338": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para supino em uma perna em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute supino em uma perna em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito. Trabalhe um lado de cada vez e repita do outro lado."
 ],
 "90339": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para crucifixo alternado em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute crucifixo alternado em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90340": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para saída de velocista em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute saída de velocista em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90341": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para agachamento em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute agachamento em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90342": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para agachamento com remada em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute agachamento com remada em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90343": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para extensão de tríceps em pé em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute extensão de tríceps em pé em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90344": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para crucifixo em T em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute crucifixo em T em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90345": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para crucifixo em W em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute crucifixo em W em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90346": [
  "Ajuste o equipamento de suspensão e segure as alças ou coloque os pés nos apoios, como mostrado para elevação em Y em suspensão.",
  "Caminhe com os pés para ajustar o ângulo do corpo ao seu nível, mantendo uma linha reta da cabeça aos calcanhares.",
  "Execute elevação em Y em suspensão devagar, controlando as fitas sem deixá-las afrouxar.",
  "Retorne ao início com controle, mantendo o abdômen/core contraído durante todo o movimento.",
  "Repita pelas repetições ou pelo tempo prescrito."
 ],
 "90347": [
  "Prepare-se para a natação só pernada e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com postura ereta e ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo gradualmente no final, em vez de parar de repente."
 ],
 "90348": [
  "Prepare-se para a natação só braçada e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com postura ereta e ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo gradualmente no final, em vez de parar de repente."
 ],
 "90349": [
  "Entre na posição inicial da extensão torácica no rolo de espuma, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90350": [
  "Posicione-se para a elevação de tibial anterior, com o peso do corpo e postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, liderando com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90351": [
  "Posicione-se para os pés na barra, com o peso do corpo e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90352": [
  "Posicione-se para a suspensão com toalha, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90353": [
  "Posicione-se para a rosca isométrica com toalha, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90354": [
  "Posicione-se para a flexão de joelhos deslizando com toalha, com o peso do corpo e a articulação trabalhada alinhada com a resistência.",
  "Mova-se por toda a amplitude confortável, contraindo bem o músculo-alvo.",
  "Pause brevemente no final da amplitude.",
  "Retorne devagar, sem deixar a carga cair, e repita."
 ],
 "90355": [
  "Pegue a barra hexagonal com pegada firme e fique ereto, com os ombros para baixo.",
  "Caminhe com passos curtos e controlados, mantendo o tronco ereto e as costelas para baixo.",
  "Não se incline para longe nem em direção à carga; mantenha o ritmo constante.",
  "Apoie a carga no chão com controle ao final do tempo prescrito."
 ],
 "90356": [
  "Posicione-se para o encolhimento de ombros com barra hexagonal, com a barra hexagonal e postura ereta e firme.",
  "Mova a carga pelo trajeto mostrado, liderando com os cotovelos e mantendo os punhos neutros.",
  "Pause brevemente no topo, sem encolher os ombros nem inclinar para o lado oposto.",
  "Desça devagar, com controle, e repita."
 ],
 "90357": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o salto com joelhos ao peito de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair."
 ],
 "90358": [
  "Posicione-se para a remada com pegada supinada com barra, com a barra e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90359": [
  "Posicione-se para o abdominal em V, com o peso do corpo, e contraia o abdômen/core antes de se mover.",
  "Mova-se devagar pela amplitude mostrada, expirando ao contrair o abdômen.",
  "Mantenha a pelve e as costelas controladas; não puxe com o pescoço nem balance.",
  "Retorne com controle ao início e repita."
 ],
 "90360": [
  "Prepare-se para o VersaClimber e comece em ritmo leve para aquecer.",
  "Aumente até um ritmo moderado e sustentável, com postura ereta e ombros relaxados.",
  "Mantenha o movimento contínuo e ritmado pelo tempo prescrito.",
  "Reduza o ritmo gradualmente no final, em vez de parar de repente."
 ],
 "90361": [
  "Fique em pé, ereto, com os pés mais ou menos na largura do quadril, e contraia o abdômen/core.",
  "Carregue o quadril e os joelhos e execute o salto vertical de forma explosiva.",
  "Aterrisse suavemente, com os joelhos alinhados com a ponta dos pés e o quadril para trás para absorver o impacto.",
  "Recupere o equilíbrio antes da próxima repetição, em vez de se apressar.",
  "Encerre a série se a qualidade da aterrissagem cair."
 ],
 "90362": [
  "Entre na posição inicial da caminhada abraçando os joelhos, sem forçar a amplitude.",
  "Avance aos poucos até a posição de alongamento ou mobilidade, até sentir uma leve tensão, nunca dor.",
  "Respire devagar e segure a posição ou mova-se suavemente pela amplitude, como mostrado.",
  "Retorne ao início com controle e repita do outro lado, quando aplicável."
 ],
 "90363": [
  "Posicione-se para o avanço caminhando com rotação, com o peso do corpo, pés firmes no chão e abdômen/core contraído.",
  "Desça flexionando o quadril e os joelhos ao mesmo tempo, mantendo o peito erguido e os joelhos alinhados com a ponta dos pés.",
  "Alcance a profundidade mostrada mantendo a pressão em todo o pé.",
  "Empurre o chão para voltar a ficar em pé, contraindo os glúteos no topo.",
  "Repita pelas repetições prescritas."
 ],
 "90364": [
  "Posicione-se com uma medicine ball e contraia o abdômen/core, com as costas retas e o quadril carregado.",
  "Empurre o chão de forma explosiva para executar o wall ball, mantendo a carga perto do corpo.",
  "Termine na posição de recepção ou acima da cabeça, com as articulações travadas e o equilíbrio controlado.",
  "Desça a carga com controle, reajuste a posição e repita.",
  "Use uma carga que você consiga mover rápido, com técnica limpa em todas as repetições."
 ],
 "90365": [
  "Posicione-se para o agachamento isométrico na parede, com o abdômen/core contraído e as articulações alinhadas.",
  "Segure a posição parado, respirando de forma constante, sem deixar o quadril cair ou girar.",
  "Mantenha a tensão em todo o corpo pelo tempo prescrito.",
  "Desça com controle e descanse antes da próxima série."
 ],
 "90366": [
  "Posicione-se para a elevação de pernas estendidas com carga nas barras paralelas, com carga adicional e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90367": [
  "Posicione-se para a flexão de braços inclinada aberta, com o peso do corpo, escápulas puxadas para trás e para baixo.",
  "Desça a carga ou o corpo com controle até alongar o peito, com os cotovelos em um ângulo confortável.",
  "Empurre de volta em um arco suave, sem quicar nem encolher os ombros.",
  "Termine com os braços estendidos e o peito contraído, depois repita.",
  "Mantenha os punhos alinhados sobre os cotovelos durante todo o movimento."
 ],
 "90368": [
  "Posicione-se para o rolo de punho, com o peso do corpo, e contraia o abdômen/core.",
  "Execute o movimento exatamente como mostrado, em toda a amplitude confortável.",
  "Controle tanto a fase de subida quanto a de descida, sem usar impulso.",
  "Retorne ao início e repita pelas repetições ou pelo tempo prescrito."
 ],
 "90369": [
  "Posicione-se para a remada Yates com barra, com a barra e pegada firme, peito aberto.",
  "Puxe levando os cotovelos para baixo e para trás, apertando as escápulas uma contra a outra.",
  "Pause brevemente no final da puxada, sem encolher os ombros nem balançar.",
  "Retorne devagar até o alongamento completo, com controle, e repita."
 ],
 "90370": [
  "Posicione-se para o desenvolvimento Z com barra, com a barra na altura dos ombros e o abdômen/core contraído.",
  "Empurre a carga acima da cabeça até estender os braços, sem arquear a lombar.",
  "Mantenha as costelas para baixo e os glúteos contraídos enquanto a carga passa pelo rosto.",
  "Desça com controle de volta à altura dos ombros e repita."
 ],
 "90371": [
  "Ajuste um banco inclinado entre 30 e 45 graus e deite de bruços com o peito apoiado no encosto.",
  "Segure um haltere em cada mão com os braços pendendo em direção ao chão, palmas voltadas uma para a outra ou levemente giradas.",
  "Empurre os halteres para cima e levemente para a frente até estender os braços, mantendo o peito no apoio.",
  "Desça os halteres devagar até a posição inicial, sentindo o alongamento do peito.",
  "Repita pelo número desejado de repetições."
 ],
 "3281": [
  "Ajuste a barra do Smith na altura dos ombros e posicione-a à frente do pescoço, apoiada nos ombros, segurando-a com as mãos um pouco mais afastadas que a largura dos ombros.",
  "Fique em pé com os pés na largura dos ombros, pontas levemente para fora, e destrave a barra.",
  "Mantendo o tronco ereto e o abdômen firme, flexione joelhos e quadris para descer.",
  "Desça até as coxas ficarem paralelas ao chão ou o mais baixo que sua mobilidade permitir.",
  "Empurre o chão com os pés para voltar à posição inicial e repita pelo número desejado de repetições."
 ],
 "0179": [
  "Ajuste a polia na posição baixa do cabo e selecione a carga.",
  "Fique de lado para a máquina, com os pés na largura dos ombros e leve flexão nos joelhos.",
  "Segure a alça com a mão mais afastada da polia, braço estendido para baixo e leve flexão no cotovelo.",
  "Eleve o braço em arco, de baixo para cima e cruzando à frente do corpo, até a altura do ombro oposto.",
  "Retorne devagar à posição inicial mantendo a tensão no peito, complete as repetições e troque de lado."
 ]
})

// Prescription defaults per exercise, consulted by defaultConfig/modeOf.
// mode: 'reps' | 'time' | 'cardio'; reps is the top of the range with
// repsMin as the bottom; rest is seconds between sets; side = unilateral
// (reps counts both sides); bodyweight = no external load by default.
// Exercises without an entry keep the previous global behaviour exactly.
export const EXERCISE_DEFAULTS = Object.freeze({
 "0970": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0997": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0991": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1018": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0628": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0099": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0028": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0031": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0054": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0041": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0046": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0073": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0076": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0078": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "2810": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "3305": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0128": {
  "mode": "time",
  "sets": 4,
  "sec": 30,
  "rest": 60
 },
 "0788": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "2204": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "0284": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "3211": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0105": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0206": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0151": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1261": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0235": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0169": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0179": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0196": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0234": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0214": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0222": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1723": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0860": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0246": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0247": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1326": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0106": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0490": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0298": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0299": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0277": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "1300": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0336": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0660": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "3643": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0300": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0302": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1646": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0319": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0325": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0320": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0327": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0345": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0372": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0375": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1700": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0396": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0363": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0409": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0413": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1670": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "1671": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0432": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0437": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "2141": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 8
 },
 "0452": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0040": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0581": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1299": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0492": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "3666": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 5
 },
 "0499": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0052": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0534": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0521": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1345": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0546": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0541": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0550": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0554": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0335": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0685": {
  "mode": "cardio",
  "sets": 1,
  "min": 30,
  "speed": 9
 },
 "1460": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0248": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1425": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0573": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1452": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1451": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0587": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0598": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "2285": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1350": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0596": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0579": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0607": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0631": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0352": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0545": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "0648": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "3145": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0494": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0207": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0602": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "0002": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "1368": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "0091": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0391": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "0599": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "3147": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "0361": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "3888": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0323": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "0539": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "3563": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "0735": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "3361": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 90,
  "side": true,
  "bodyweight": true
 },
 "1359": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0751": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0753": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "1433": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0757": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0765": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "3281": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0776": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0414": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0426": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0117": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0808": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0436": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0811": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0553": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0122": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0113": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "1429": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "0218": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0127": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "0439": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90001": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90002": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90003": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90004": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 8
 },
 "90005": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90006": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 12
 },
 "90007": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90008": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90009": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90010": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90011": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90012": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90013": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90014": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90015": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90016": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90017": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90018": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90019": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90020": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90021": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90022": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90023": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90024": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90025": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90026": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90027": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90028": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90029": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90030": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90031": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90032": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90033": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90034": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90035": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90036": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90037": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90038": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90039": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90040": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90041": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90042": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90043": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90044": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90045": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90046": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90047": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90048": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90049": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90050": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90051": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90052": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90053": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90054": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90055": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90056": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90057": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90058": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90059": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90060": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90061": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90062": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90063": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90064": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90065": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90066": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90067": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90068": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90069": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90070": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90071": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90072": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90073": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90074": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90075": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90076": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90077": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90078": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90079": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90080": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90081": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90082": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90083": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90084": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90085": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90086": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90087": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90088": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90089": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90090": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90091": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90092": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90093": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90094": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90095": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90096": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90097": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90098": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90099": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90100": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90101": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90102": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90103": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90104": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90105": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90106": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90107": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90108": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 90
 },
 "90109": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90110": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90111": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90112": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90113": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90114": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90115": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90116": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90117": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90118": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90119": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90120": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90121": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90122": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90123": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90124": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90125": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90126": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90127": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90128": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90129": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90130": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90131": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90132": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90133": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90134": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90135": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90136": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90137": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 90
 },
 "90138": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90139": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90140": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90141": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90142": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90143": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90144": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90145": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90146": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90147": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90148": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90149": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90150": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90151": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90152": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90153": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90154": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90155": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90156": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90157": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90158": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90159": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90160": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90161": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90162": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90163": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90164": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90165": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90166": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90167": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90168": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90169": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90170": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90171": {
  "mode": "time",
  "sets": 4,
  "sec": 30,
  "rest": 60
 },
 "90172": {
  "mode": "cardio",
  "sets": 1,
  "min": 30,
  "speed": 5
 },
 "90173": {
  "mode": "time",
  "sets": 6,
  "sec": 60,
  "rest": 90
 },
 "90174": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90175": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90176": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90177": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90178": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90179": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90180": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90181": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90182": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90183": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 90
 },
 "90184": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90185": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90186": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90187": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90188": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90189": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90190": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90191": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90192": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90193": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90194": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90195": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 90
 },
 "90196": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90197": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90198": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90199": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90200": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90201": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90202": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90203": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90204": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90205": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90206": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90207": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90208": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90209": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90210": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90211": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90212": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90213": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90214": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90215": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90216": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90217": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90218": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90219": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90220": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90221": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90222": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90223": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90224": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90225": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90226": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90227": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90228": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90229": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90230": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90231": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90232": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90233": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90234": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90235": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90236": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90237": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90238": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90239": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90240": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90241": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90242": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90243": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90244": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90245": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90246": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90247": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 12
 },
 "90248": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90249": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90250": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90251": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90252": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90253": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90254": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90255": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90256": {
  "mode": "time",
  "sets": 3,
  "sec": 60,
  "rest": 60
 },
 "90257": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90258": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90259": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90260": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90261": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90262": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 12,
  "rest": 60,
  "side": true
 },
 "90263": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90264": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90265": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90266": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90267": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true,
  "side": true
 },
 "90268": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90269": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true,
  "side": true
 },
 "90270": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90271": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90272": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90273": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90274": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90275": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90276": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90277": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90278": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "side": true
 },
 "90279": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90280": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90281": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90282": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90283": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90284": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90285": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90286": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90287": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90288": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90289": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90290": {
  "mode": "reps",
  "sets": 3,
  "reps": 12,
  "repsMin": 10,
  "rest": 60
 },
 "90291": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90292": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90293": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90294": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90295": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90296": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90297": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90298": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90299": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90300": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90301": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90302": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90303": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90304": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90305": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90306": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90307": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90308": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "bodyweight": true
 },
 "90309": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90310": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90311": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90312": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90313": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90314": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90315": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90316": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90317": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90318": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90319": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90320": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90321": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90322": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90323": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90324": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90325": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90326": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90327": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90328": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90329": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90330": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90331": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90332": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90333": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90334": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90335": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90336": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90337": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90338": {
  "mode": "reps",
  "sets": 3,
  "reps": 16,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true,
  "side": true
 },
 "90339": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90340": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90341": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90342": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90343": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90344": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90345": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90346": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90347": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90348": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 2
 },
 "90349": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90350": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90351": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90352": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90353": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90354": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90355": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 90
 },
 "90356": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90357": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90358": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90359": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90360": {
  "mode": "cardio",
  "sets": 1,
  "min": 20,
  "speed": 8
 },
 "90361": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90362": {
  "mode": "time",
  "sets": 2,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "90363": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90364": {
  "mode": "reps",
  "sets": 3,
  "reps": 8,
  "repsMin": 6,
  "rest": 90,
  "bodyweight": true
 },
 "90365": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60
 },
 "90366": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 12,
  "rest": 60
 },
 "90367": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90368": {
  "mode": "reps",
  "sets": 3,
  "reps": 15,
  "repsMin": 10,
  "rest": 60,
  "bodyweight": true
 },
 "90369": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90370": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "90371": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90
 },
 "3419": {
  "mode": "time",
  "sets": 3,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "0669": {
  "mode": "time",
  "sets": 3,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "1377": {
  "mode": "time",
  "sets": 3,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "1494": {
  "mode": "time",
  "sets": 3,
  "sec": 45,
  "rest": 30,
  "bodyweight": true
 },
 "1511": {
  "mode": "time",
  "sets": 3,
  "sec": 30,
  "rest": 30,
  "bodyweight": true
 },
 "1160": {
  "mode": "reps",
  "sets": 3,
  "reps": 10,
  "repsMin": 8,
  "rest": 90,
  "bodyweight": true
 },
 "0630": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60,
  "bodyweight": true
 },
 "3224": {
  "mode": "time",
  "sets": 3,
  "sec": 45,
  "rest": 60,
  "bodyweight": true
 },
 "3360": {
  "mode": "time",
  "sets": 3,
  "sec": 40,
  "rest": 60,
  "bodyweight": true
 },
 "2612": {
  "mode": "time",
  "sets": 3,
  "sec": 60,
  "rest": 60,
  "bodyweight": true
 }
})
