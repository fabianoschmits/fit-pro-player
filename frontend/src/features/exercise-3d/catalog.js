// 3D mapping for the current sprite catalogue. Execution uses auto-orbit;
// principal/expanded media outside execution uses a fixed camera. Collapsed
// rows/cards keep their previous BodyMap/sprite thumbnails.
// Every FPP exercise was matched by movement, body position, equipment,
// grip/attachment and bilateral/unilateral execution, not by name alone.
// Exercises whose only candidate would change the prescription stay on
// the sprite for now and are listed in EXERCISE_3D_SPRITE_ONLY below.
import { EXERCISE_3D_EXPANSION } from './catalog-expansion.js'

export const EXERCISE_3D_COMMIT = '80680b74a694138bb78b3e05ccd2ad7b6cb7c073'
// Clips are served from the pinned upstream commit through jsDelivr (MIT,
// immutable cache, CORS) so the catalogue can grow without growing the
// deployment; the original 126-exercise subset also ships same-origin and
// is the fallback if the CDN is unreachable.
export const EXERCISE_3D_DATA_BASE =
  `https://cdn.jsdelivr.net/gh/cihataykas/talktofit-3d-exercises@${EXERCISE_3D_COMMIT}/data`
export const EXERCISE_3D_CDN_FALLBACK_BASE =
  `https://cdn.statically.io/gh/cihataykas/talktofit-3d-exercises@${EXERCISE_3D_COMMIT}/data`
export const EXERCISE_3D_FALLBACK_BASE = `/exercise-3d/${EXERCISE_3D_COMMIT.slice(0, 8)}`

const EXERCISE_3D_ORIGINAL = Object.freeze({
  // 0003 air bike
  '0003': { exerciseId: '0003', clipId: 'bicycle-crunches', className: 'exact' },
  // 0017 assisted pull-up
  '0017': { exerciseId: '0017', clipId: 'machine-assisted-pull-up', className: 'exact' },
  // 0025 barbell bench press
  '0025': { exerciseId: '0025', clipId: 'barbell-bench-press', className: 'exact' },
  // 0027 barbell bent over row
  '0027': { exerciseId: '0027', clipId: 'barbell-bent-over-row', className: 'exact' },
  // 0030 barbell close-grip bench press
  '0030': { exerciseId: '0030', clipId: 'barbell-close-grip-bench-press', className: 'exact' },
  // 0032 barbell deadlift
  '0032': { exerciseId: '0032', clipId: 'barbell-deadlift', className: 'exact' },
  // 0033 barbell decline bench press
  '0033': { exerciseId: '0033', clipId: 'decline-barbell-bench-press', className: 'exact' },
  // 0038 barbell drag curl
  '0038': { exerciseId: '0038', clipId: 'barbell-drag-curl', className: 'exact' },
  // 0042 barbell front squat
  '0042': { exerciseId: '0042', clipId: 'front-squat', className: 'exact' },
  // 0043 barbell full squat
  '0043': { exerciseId: '0043', clipId: 'barbell-squat', className: 'exact' },
  // 0047 barbell incline bench press
  '0047': { exerciseId: '0047', clipId: 'barbell-incline-bench-press', className: 'close', note: "Incline rack angle is a little lower than the 45 degrees in the FPP instructions." },
  // 0058 barbell lying lifting (on hip)
  '0058': { exerciseId: '0058', clipId: 'barbell-hip-thrust', className: 'exact' },
  // 0060 barbell lying triceps extension skull crusher
  '0060': { exerciseId: '0060', clipId: 'barbell-skullcrusher', className: 'exact' },
  // 0074 barbell rack pull
  '0074': { exerciseId: '0074', clipId: 'barbell-rack-pull', className: 'exact' },
  // 0080 barbell reverse curl
  '0080': { exerciseId: '0080', clipId: 'reverse-grip-barbell-curl', className: 'exact' },
  // 0085 barbell romanian deadlift
  '0085': { exerciseId: '0085', clipId: 'barbell-romanian-deadlift', className: 'exact' },
  // 0095 barbell shrug
  '0095': { exerciseId: '0095', clipId: 'barbell-shrug', className: 'exact' },
  // 0120 barbell upright row
  '0120': { exerciseId: '0120', clipId: 'barbell-upright-row', className: 'exact' },
  // 0126 barbell wrist curl
  '0126': { exerciseId: '0126', clipId: 'barbell-wrist-curl', className: 'exact' },
  // 0129 bench dip (knees bent)
  '0129': { exerciseId: '0129', clipId: 'bench-dips', className: 'exact' },
  // 0162 cable front raise
  '0162': { exerciseId: '0162', clipId: 'cable-front-raise', className: 'exact' },
  // 0165 cable hammer curl (with rope)
  '0165': { exerciseId: '0165', clipId: 'cable-rope-hammer-curl', className: 'exact' },
  // 0175 cable kneeling crunch
  '0175': { exerciseId: '0175', clipId: 'kneeling-cable-crunch', className: 'exact' },
  // 0178 cable lateral raise
  '0178': { exerciseId: '0178', clipId: 'cable-low-single-arm-lateral-raise', className: 'ambiguous-accepted', note: "FPP sprite is unilateral from a low pulley, matching the clip; generic instructions saying both handles were not followed." },
  // 0197 cable pulldown (pro lat bar)
  '0197': { exerciseId: '0197', clipId: 'wide-grip-lat-pulldown', className: 'close', note: "Wide pronated pulldown matches the FPP sprite/instructions; it is not a neutral pro-lat grip." },
  // 0198 cable pulldown
  '0198': { exerciseId: '0198', clipId: 'lat-pulldown', className: 'exact' },
  // 0200 cable pushdown (with rope attachment)
  '0200': { exerciseId: '0200', clipId: 'cable-rope-pushdown', className: 'exact' },
  // 0201 cable pushdown
  '0201': { exerciseId: '0201', clipId: 'cable-bar-pushdown', className: 'close', note: "FPP instructions specify a straight bar on a high pulley." },
  // 0225 cable standing cross-over high reverse fly
  '0225': { exerciseId: '0225', clipId: 'cable-crossover-rear-delt-fly', className: 'exact' },
  // 0227 cable standing fly
  '0227': { exerciseId: '0227', clipId: 'cable-pec-fly', className: 'close', note: "Standing cable fly with handles brought together at chest height." },
  // 0228 cable standing hip extension
  '0228': { exerciseId: '0228', clipId: 'cable-kickback', className: 'exact' },
  // 0238 cable straight arm pulldown
  '0238': { exerciseId: '0238', clipId: 'straight-arm-lat-pulldown', className: 'exact' },
  // 0251 chest dip
  '0251': { exerciseId: '0251', clipId: 'parralel-bar-dips', className: 'close', note: "Parallel-bar dip; same clip as triceps dip, without a separate chest-emphasis torso angle." },
  // 0274 crunch floor
  '0274': { exerciseId: '0274', clipId: 'crunches', className: 'exact' },
  // 0276 dead bug
  '0276': { exerciseId: '0276', clipId: 'dead-bug', className: 'exact' },
  // 0279 decline push-up
  '0279': { exerciseId: '0279', clipId: 'decline-push-up', className: 'exact' },
  // 0282 decline sit-up
  '0282': { exerciseId: '0282', clipId: 'decline-sit-up', className: 'exact' },
  // 0283 diamond push-up
  '0283': { exerciseId: '0283', clipId: 'diamond-push-ups', className: 'exact' },
  // 0289 dumbbell bench press
  '0289': { exerciseId: '0289', clipId: 'dumbbell-bench-press', className: 'exact' },
  // 0292 dumbbell one arm bent-over row
  '0292': { exerciseId: '0292', clipId: 'dumbbell-row-unilateral', className: 'exact' },
  // 0293 dumbbell bent over row
  '0293': { exerciseId: '0293', clipId: 'dumbbell-row-bilateral', className: 'exact' },
  // 0294 dumbbell biceps curl
  '0294': { exerciseId: '0294', clipId: 'dumbbell-curl', className: 'exact' },
  // 0297 dumbbell concentration curl
  '0297': { exerciseId: '0297', clipId: 'dumbbell-concentration-curl', className: 'exact' },
  // 0301 dumbbell decline bench press
  '0301': { exerciseId: '0301', clipId: 'dumbbell-decline-bench-press', className: 'exact' },
  // 0308 dumbbell fly
  '0308': { exerciseId: '0308', clipId: 'dumbbell-chest-fly', className: 'exact' },
  // 0310 dumbbell front raise
  '0310': { exerciseId: '0310', clipId: 'dumbbell-front-raise', className: 'exact' },
  // 0313 dumbbell hammer curl
  '0313': { exerciseId: '0313', clipId: 'dumbbell-hammer-curl', className: 'exact' },
  // 0314 dumbbell incline bench press
  '0314': { exerciseId: '0314', clipId: 'dumbbell-incline-bench-press', className: 'exact' },
  // 0318 dumbbell incline curl
  '0318': { exerciseId: '0318', clipId: 'dumbbell-incline-curl', className: 'exact' },
  // 0333 dumbbell kickback
  '0333': { exerciseId: '0333', clipId: 'dumbbell-tricep-kickback', className: 'exact' },
  // 0334 dumbbell lateral raise
  '0334': { exerciseId: '0334', clipId: 'dumbbell-lateral-raise', className: 'exact' },
  // 0351 dumbbell lying triceps extension
  '0351': { exerciseId: '0351', clipId: 'dumbbell-skullcrusher', className: 'exact' },
  // 0378 dumbbell rear fly
  '0378': { exerciseId: '0378', clipId: 'dumbbell-rear-delt-fly', className: 'exact' },
  // 0381 dumbbell rear lunge
  '0381': { exerciseId: '0381', clipId: 'dumbbell-reverse-lunge', className: 'exact' },
  // 0385 dumbbell reverse wrist curl
  '0385': { exerciseId: '0385', clipId: 'dumbbell-wrist-extension', className: 'exact' },
  // 0389 dumbbell seated bench extension
  '0389': { exerciseId: '0389', clipId: 'dumbbell-seated-overhead-tricep-extension', className: 'exact' },
  // 0405 dumbbell seated shoulder press
  '0405': { exerciseId: '0405', clipId: 'dumbbell-seated-overhead-press', className: 'exact' },
  // 0406 dumbbell shrug
  '0406': { exerciseId: '0406', clipId: 'dumbbell-shrug', className: 'exact' },
  // 0407 dumbbell side bend
  '0407': { exerciseId: '0407', clipId: 'dumbbell-side-bend', className: 'exact' },
  // 0410 dumbbell single leg split squat
  '0410': { exerciseId: '0410', clipId: 'dumbbell-bulgarian-split-squat', className: 'exact' },
  // 0431 dumbbell step-up
  '0431': { exerciseId: '0431', clipId: 'dumbbell-step-up-low', className: 'ambiguous-accepted', note: "FPP sprite uses a low bench/step with dumbbells, matching the low step-up clip." },
  // 0472 hanging leg raise
  '0472': { exerciseId: '0472', clipId: 'hanging-leg-raise', className: 'exact' },
  // 0489 hyperextension
  '0489': { exerciseId: '0489', clipId: 'back-extension', className: 'exact' },
  // 0493 incline push-up
  '0493': { exerciseId: '0493', clipId: 'incline-push-up', className: 'exact' },
  // 0514 jump squat
  '0514': { exerciseId: '0514', clipId: 'jump-squats', className: 'exact' },
  // 0549 kettlebell swing
  '0549': { exerciseId: '0549', clipId: 'kettlebell-swing', className: 'exact' },
  // 0577 lever chest press
  '0577': { exerciseId: '0577', clipId: 'machine-chest-press', className: 'exact' },
  // 0584 lever lateral raise
  '0584': { exerciseId: '0584', clipId: 'machine-lateral-raise', className: 'exact' },
  // 0585 lever leg extension
  '0585': { exerciseId: '0585', clipId: 'machine-leg-extension', className: 'exact' },
  // 0586 lever lying leg curl
  '0586': { exerciseId: '0586', clipId: 'lying-leg-curl', className: 'exact' },
  // 0592 lever preacher curl
  '0592': { exerciseId: '0592', clipId: 'machine-preacher-curl', className: 'exact' },
  // 0593 lever reverse hyperextension
  '0593': { exerciseId: '0593', clipId: 'reverse-hyperextension', className: 'exact' },
  // 0594 lever seated calf raise
  '0594': { exerciseId: '0594', clipId: 'seated-calf-raise', className: 'exact' },
  // 0597 lever seated hip abduction
  '0597': { exerciseId: '0597', clipId: 'machine-hip-abduction', className: 'close', note: "Seated machine hip abduction." },
  // 0603 lever shoulder press
  '0603': { exerciseId: '0603', clipId: 'selectorized-overhead-press-machine', className: 'ambiguous-accepted', note: "Seated selectorized shoulder-press machine matches the FPP sprite and lever-machine prescription." },
  // 0605 lever standing calf raise
  '0605': { exerciseId: '0605', clipId: 'standing-calf-raise-machine', className: 'exact' },
  // 0606 lever t bar row
  '0606': { exerciseId: '0606', clipId: 'machine-plate-loaded-t-bar-row', className: 'close', note: "Chest-supported plate-loaded T-bar row, as in the FPP sprite." },
  // 0630 mountain climber
  '0630': { exerciseId: '0630', clipId: 'mountain-climber', className: 'exact' },
  // 0651 pull up (neutral grip)
  '0651': { exerciseId: '0651', clipId: 'neutral-grip-pull-up', className: 'exact' },
  // 0652 pull-up
  '0652': { exerciseId: '0652', clipId: 'pull-ups', className: 'exact' },
  // 0662 push-up
  '0662': { exerciseId: '0662', clipId: 'push-up', className: 'exact' },
  // 0687 russian twist
  '0687': { exerciseId: '0687', clipId: 'bodyweight-russian-twist', className: 'exact' },
  // 0688 scapular pull-up
  '0688': { exerciseId: '0688', clipId: 'scapular-pull-up', className: 'exact' },
  // 0739 sled 45в° leg press
  '0739': { exerciseId: '0739', clipId: 'machine-leg-press', className: 'close', note: "Angled machine/sled leg press." },
  // 0743 sled hack squat
  '0743': { exerciseId: '0743', clipId: 'machine-hack-squat', className: 'exact' },
  // 0748 smith bench press
  '0748': { exerciseId: '0748', clipId: 'smith-machine-bench-press', className: 'exact' },
  // 0768 smith single leg split squat
  '0768': { exerciseId: '0768', clipId: 'smith-machine-bulgarian-split-squat', className: 'exact' },
  // 0814 triceps dip
  '0814': { exerciseId: '0814', clipId: 'parralel-bar-dips', className: 'close', note: "Parallel-bar dip as in the FPP sprite; same clip as chest dip." },
  // 0818 twin handle parallel grip lat pulldown
  '0818': { exerciseId: '0818', clipId: 'neutral-grip-lat-pulldown', className: 'close', note: "Parallel/neutral-grip lat pulldown." },
  // 0834 weighted front raise
  '0834': { exerciseId: '0834', clipId: 'plate-front-raise', className: 'close', note: "Sprite and clip use a plate; generic FPP instructions mention dumbbells." },
  // 0841 weighted pull-up
  '0841': { exerciseId: '0841', clipId: 'weighted-pull-ups', className: 'exact' },
  // 0846 weighted russian twist
  '0846': { exerciseId: '0846', clipId: 'dumbbell-russian-twist', className: 'close', note: "Weighted Russian twist performed with a dumbbell." },
  // 0861 cable seated row
  '0861': { exerciseId: '0861', clipId: 'machine-seated-cable-row', className: 'exact' },
  // 0865 lying leg-hip raise
  '0865': { exerciseId: '0865', clipId: 'lying-straight-leg-raise', className: 'close', note: "Lying straight-leg raise; no extra hip-lift emphasis." },
  // 0868 cable curl
  '0868': { exerciseId: '0868', clipId: 'cable-bar-curl', className: 'close', note: "FPP does not specify the cable attachment; clip uses a straight bar." },
  // 0872 reverse crunch
  '0872': { exerciseId: '0872', clipId: 'reverse-crunch', className: 'exact' },
  // 0979 band horizontal pallof press
  '0979': { exerciseId: '0979', clipId: 'pallof-press', className: 'close', note: "Band anchored at waist height, standing perpendicular and pressing forward, as in the FPP sprite." },
  // 1004 band squat
  '1004': { exerciseId: '1004', clipId: 'band-squat', className: 'exact' },
  // 1160 burpee
  '1160': { exerciseId: '1160', clipId: 'burpee', className: 'exact' },
  // 1311 wide hand push up
  '1311': { exerciseId: '1311', clipId: 'wide-push-ups', className: 'exact' },
  // 1385 lever seated squat calf raise on leg press machine
  '1385': { exerciseId: '1385', clipId: 'horizontal-leg-press-calf-press', className: 'close', note: "Calf press on a leg-press platform; machine angle differs from a sled 45 setup." },
  // 1408 band hip lift
  '1408': { exerciseId: '1408', clipId: 'band-glute-bridge', className: 'exact' },
  // 1409 barbell glute bridge
  '1409': { exerciseId: '1409', clipId: 'barbell-glute-bridge', className: 'exact' },
  // 1457 barbell standing wide military press
  '1457': { exerciseId: '1457', clipId: 'barbell-overhead-press', className: 'close', note: "Standing barbell overhead press; grip is wide as prescribed." },
  // 1489 sissy squat
  '1489': { exerciseId: '1489', clipId: 'sissy-squat', className: 'exact' },
  // 1604 world greatest stretch
  '1604': { exerciseId: '1604', clipId: 'worlds-greatest-stretch', className: 'exact' },
  // 1722 cable high pulley overhead tricep extension
  '1722': { exerciseId: '1722', clipId: 'cable-rope-overhead-tricep-extension', className: 'exact', note: "FPP instructions specify a rope on a high pulley, facing away and extending overhead." },
  // 1757 dumbbell single leg deadlift
  '1757': { exerciseId: '1757', clipId: 'single-leg-dumbbell-romanian-deadlift', className: 'close', note: "Single-leg hip hinge with dumbbell load; Romanian pattern matches the prescribed execution." },
  // 1759 single leg squat (pistol) male
  '1759': { exerciseId: '1759', clipId: 'pistol-squat', className: 'exact' },
  // 1760 dumbbell goblet squat
  '1760': { exerciseId: '1760', clipId: 'dumbbell-goblet-squat', className: 'exact' },
  // 2137 dumbbell arnold press
  '2137': { exerciseId: '2137', clipId: 'arnold-press', className: 'exact' },
  // 2138 stationary bike run v. 3
  '2138': { exerciseId: '2138', clipId: 'indoor-cycling-spin', className: 'close', note: "Stationary-bike pedalling; assault bike rejected because moving arms change the exercise." },
  // 2142 ski ergometer
  '2142': { exerciseId: '2142', clipId: 'ski-erg', className: 'exact' },
  // 2292 dumbbell rear delt raise
  '2292': { exerciseId: '2292', clipId: 'dumbbell-rear-delt-fly', className: 'close', note: "Bent-over rear-delt raise/fly with dumbbells." },
  // 2311 walking on stepmill
  '2311': { exerciseId: '2311', clipId: 'stair-climber', className: 'exact' },
  // 2355 arm slingers hanging bent knee legs
  '2355': { exerciseId: '2355', clipId: 'hanging-knee-raises', className: 'close', note: "Name mentions arm slingers, but FPP instructions and sprite hang from a bar with bent knees, as in the clip." },
  // 2612 jump rope
  '2612': { exerciseId: '2612', clipId: 'jump-rope', className: 'exact' },
  // 3013 low glute bridge on floor
  '3013': { exerciseId: '3013', clipId: 'glute-bridge', className: 'exact' },
  // 3017 barbell pendlay row
  '3017': { exerciseId: '3017', clipId: 'pendlay-row', className: 'exact' },
  // 3165 bodyweight standing row (with towel)
  '3165': { exerciseId: '3165', clipId: 'towel-doorframe-row', className: 'close', note: "Towel anchored in front, leaning back and rowing to the chest, as in the FPP sprite." },
  // 3224 jack jump (male)
  '3224': { exerciseId: '3224', clipId: 'jumping-jack', className: 'exact' },
  // 3294 archer push up
  '3294': { exerciseId: '3294', clipId: 'archer-push-up', className: 'exact' },
  // 3360 bear crawl
  '3360': { exerciseId: '3360', clipId: 'bear-crawl', className: 'exact' },
  // 3418 l-pull-up
  '3418': { exerciseId: '3418', clipId: 'l-sit-pull-up', className: 'exact' },
  // 3470 forward lunge (male)
  '3470': { exerciseId: '3470', clipId: 'forward-lunge', className: 'exact' },
  // 3645 single leg bridge with outstretched leg
  '3645': { exerciseId: '3645', clipId: 'single-leg-glute-bridge', className: 'exact' },
})

// Current sprite exercises intentionally left without 3D in this rollout.
export const EXERCISE_3D_SPRITE_ONLY = Object.freeze({
  '0006': "No alternate heel-touch equivalent.", // alternate heel touchers
  '0019': "Assisted kneeling dip; candidate is a seated machine dip, changing position and assistance.", // assisted triceps dip (kneeling)
  '0044': "Barbell good morning; candidate has no barbell and hands behind the head.", // barbell good morning
  '0168': "Standing cable hip adduction; candidate is a seated adduction machine.", // cable hip adduction
  '0171': "Incline-bench cable fly; candidate is a standing low-to-high fly, changing position/angle.", // cable incline fly
  '0447': "EZ-bar curl; candidate uses a straight barbell, changing grip/bar shape.", // ez barbell curl
  '0459': "No flutter-kicks equivalent.", // flutter kicks
  '0572': "Assisted chin-up with supinated grip in the sprite; candidate is a pronated assisted pull-up.", // lever assisted chin-up
  '0659': "Wall push-up; candidate is an incline push-up, changing height/load.", // push-up (wall)
  '0669': "No rear-deltoid/cross-body shoulder-stretch equivalent in the same position.", // rear deltoid stretch
  '0699': "No shoulder-tap push-up equivalent; push-up plus is a different movement.", // shoulder tap push-up
  '0710': "Side-lying hip abduction in the sprite; candidate is standing hip abduction.", // side hip abduction
  '0756': "Smith-machine hip thrust; candidate is a dedicated hip-thrust machine, changing equipment/bar path.", // smith hip raise
  '0832': "Floor weighted crunch; candidate is a machine crunch.", // weighted crunch
  '0857': "Ab-wheel rollout; candidate is a suspension kneeling rollout, changing equipment.", // wheel rollerout
  '0980': "Band bent-over hip extension; candidate uses a cable instead of a band.", // band bent-over hip extension
  '1253': "Lever donkey calf raise; candidate is unloaded/bodyweight against a pole, without the machine pad/load.", // lever donkey calf raise
  '1373': "Bodyweight standing calf raise; candidate is a standing calf-raise machine.", // bodyweight standing calf raise
  '1377': "No wall calf-stretch equivalent.", // calf stretch with hands against wall
  '1387': "Bodyweight one-leg floor calf raise; candidate holds dumbbells, changing the load.", // one leg floor calf raise
  '1459': "Dumbbell Romanian deadlift; only deficit/kickstand/cross-body/single-leg variants exist, and stiff-leg changes knee/hip execution.", // dumbbell romanian deadlift
  '1471': "No inchworm equivalent.", // inchworm
  '1494': "No butterfly-stretch equivalent with the same pose.", // butterfly yoga pose
  '1511': "Standing hamstring stretch; candidate uses suspension straps and a different position.", // hamstring stretch
  '1755': "Weighted parallel-bar dip; candidate has no added load.", // weighted tricep dips
  '3006': "Seated band hip abduction; candidate is standing with the band at the ankle.", // resistance band seated hip abduction
  '3212': "No basic toe-touch equivalent.", // basic toe touch (male)
  '3419': "L-sit on the floor; candidate is on parallel bars, changing support and difficulty.", // l-sit on floor
  '3552': "No quick-feet equivalent; high knees are a different movement.", // quick feet v. 2
  '3561': "Glute bridge march; candidate is a plain glute bridge without alternating marching.", // glute bridge march
})

export const EXERCISE_3D_MAPPED = Object.freeze({ ...EXERCISE_3D_ORIGINAL, ...EXERCISE_3D_EXPANSION })
export const EXERCISE_3D_MAPPED_IDS = Object.freeze(Object.keys(EXERCISE_3D_MAPPED))
// Backwards-compatible names for the original execution rollout.
export const EXERCISE_3D_EXECUTION = EXERCISE_3D_MAPPED
export const EXERCISE_3D_EXECUTION_IDS = EXERCISE_3D_MAPPED_IDS
export const exercise3dFor = exercise => EXERCISE_3D_MAPPED[String(exercise?.id || exercise || '')] || null
export const hasExercise3d = exercise => Boolean(exercise3dFor(exercise))
