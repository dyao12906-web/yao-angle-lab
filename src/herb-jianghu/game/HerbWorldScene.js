import Phaser from 'phaser'
import { crops, patients } from '../gameData.js'

const WORLD_WIDTH = 1600
const WORLD_HEIGHT = 1000
const PLOT_COLUMNS = 6
const PLOT_ROWS = 3
const PLOT_X = 440
const PLOT_Y = 505
const PLOT_GAP_X = 121
const PLOT_GAP_Y = 122

const NPC_VISUALS = {
  messenger: {
    x: 1288,
    y: 548,
    scale: 0.94,
    badge: 0x9d4833,
    palette: {
      robe: 0x9a5745,
      robeDark: 0x6f392f,
      robeLight: 0xb86d56,
      accent: 0xd8bb78,
      collar: 0xd8c9a5,
      sash: 0x563a2d,
      trousers: 0x35453b,
      boots: 0x2b3029,
      skin: 0xd7ae83,
      hair: 0x272622,
      hairPin: 0xc89d61,
      eye: 0x2b3029,
      mouth: 0x7b4f45,
      outline: 0x2e332b,
      strap: 0x5a4536,
      satchel: 0x8b6845,
      pouchFlap: 0x5d4734,
    },
  },
  swordsman: {
    x: 1450,
    y: 670,
    scale: 0.92,
    badge: 0x496e67,
    palette: {
      robe: 0x55716a,
      robeDark: 0x314c47,
      robeLight: 0x78928a,
      accent: 0xb64038,
      collar: 0xd9d1b8,
      sash: 0x733f38,
      trousers: 0x2c3937,
      boots: 0x252e2b,
      skin: 0xd8b18a,
      hair: 0x252625,
      hairPin: 0xb53d37,
      eye: 0x28312e,
      mouth: 0x8b554d,
      outline: 0x233630,
      strap: 0x584338,
      satchel: 0x7a5c41,
      pouchFlap: 0x4f3d30,
    },
  },
  elder: {
    x: 1350,
    y: 860,
    scale: 0.96,
    badge: 0x71604e,
    palette: {
      robe: 0x786b59,
      robeDark: 0x50483d,
      robeLight: 0x958673,
      accent: 0x9b8060,
      collar: 0xd8cdb7,
      sash: 0x5b4836,
      trousers: 0x3d423b,
      boots: 0x2d302b,
      skin: 0xcfaa84,
      hair: 0xb8b4aa,
      hairPin: 0x886c50,
      eye: 0x34362f,
      mouth: 0x7c584f,
      outline: 0x38362f,
      strap: 0x5f4b38,
      satchel: 0x806344,
      pouchFlap: 0x55422f,
    },
  },
  mysterious: {
    x: 1120,
    y: 888,
    scale: 0.94,
    badge: 0x3f4b61,
    palette: {
      robe: 0x3f4a5f,
      robeDark: 0x252d3b,
      robeLight: 0x626d83,
      accent: 0xbca76f,
      collar: 0x92989f,
      sash: 0x352b2c,
      trousers: 0x242c34,
      boots: 0x1e2529,
      skin: 0xc7a17d,
      hair: 0x202326,
      hairPin: 0x9f926d,
      eye: 0x20262c,
      mouth: 0x6d4a45,
      outline: 0x1d2632,
      strap: 0x40382f,
      satchel: 0x5f4f3b,
      pouchFlap: 0x342d27,
    },
  },
  storyteller: {
    x: 1460,
    y: 490,
    scale: 0.93,
    badge: 0x776043,
    palette: {
      robe: 0x7d6048,
      robeDark: 0x513d30,
      robeLight: 0xa47c57,
      accent: 0xd0a65f,
      collar: 0xe0d4b6,
      sash: 0x49372c,
      trousers: 0x353b38,
      boots: 0x282d2a,
      skin: 0xd8b187,
      hair: 0x2a2825,
      hairPin: 0xc6a76a,
      eye: 0x2a2f2b,
      mouth: 0x87584c,
      outline: 0x322b25,
      strap: 0x5a4230,
      satchel: 0x8f6947,
      pouchFlap: 0x60452e,
    },
  },
  doctor: {
    x: 1390,
    y: 755,
    scale: 0.92,
    badge: 0x47786f,
    palette: {
      robe: 0x70968d,
      robeDark: 0x45665f,
      robeLight: 0x9ab9b0,
      accent: 0xc7b07a,
      collar: 0xf0ead9,
      sash: 0x76634a,
      trousers: 0x324844,
      boots: 0x253530,
      skin: 0xd8b58f,
      hair: 0x3d3630,
      hairPin: 0xd0b981,
      eye: 0x263a35,
      mouth: 0x875d53,
      outline: 0x29443e,
      strap: 0x66513c,
      satchel: 0x927454,
      pouchFlap: 0x604b39,
    },
  },
  master: {
    x: 1245,
    y: 875,
    scale: 0.98,
    badge: 0x697069,
    palette: {
      robe: 0x8a9189,
      robeDark: 0x5e665f,
      robeLight: 0xb6bbb2,
      accent: 0xb69a65,
      collar: 0xe8e5d9,
      sash: 0x5a503e,
      trousers: 0x3c4640,
      boots: 0x282f2b,
      skin: 0xcdaa85,
      hair: 0xd4d0c3,
      hairPin: 0x99805c,
      eye: 0x343a34,
      mouth: 0x75544d,
      outline: 0x3b403b,
      strap: 0x5f4d3c,
      satchel: 0x7f6b50,
      pouchFlap: 0x504331,
    },
  },
  child: {
    x: 1150,
    y: 775,
    scale: 0.78,
    badge: 0xb07a3e,
    palette: {
      robe: 0xb68845,
      robeDark: 0x7e5b32,
      robeLight: 0xd0aa66,
      accent: 0x527455,
      collar: 0xf0dfbd,
      sash: 0x5e4730,
      trousers: 0x3b5140,
      boots: 0x29312a,
      skin: 0xe0be99,
      hair: 0x322b24,
      hairPin: 0x77a06d,
      eye: 0x2d332c,
      mouth: 0x9a6658,
      outline: 0x46392d,
      strap: 0x6b4f34,
      satchel: 0x99744d,
      pouchFlap: 0x62492f,
    },
  },
  merchant: {
    x: 260,
    y: 745,
    scale: 0.93,
    badge: 0x8a5a37,
    palette: {
      robe: 0x8f6548,
      robeDark: 0x5c4030,
      robeLight: 0xb28663,
      accent: 0xd3ae67,
      collar: 0xe1d5b8,
      sash: 0x513b30,
      trousers: 0x3d403b,
      boots: 0x2c2e2b,
      skin: 0xd8b18a,
      hair: 0x2e2925,
      hairPin: 0xcba267,
      eye: 0x2d302b,
      mouth: 0x85594c,
      outline: 0x392d25,
      strap: 0x624531,
      satchel: 0xa0784f,
      pouchFlap: 0x68492f,
    },
  },
  constable: {
    x: 150,
    y: 610,
    scale: 0.96,
    badge: 0x4b596a,
    palette: {
      robe: 0x4e5b6b,
      robeDark: 0x303945,
      robeLight: 0x718092,
      accent: 0x9b473e,
      collar: 0xd1c9b6,
      sash: 0x4b3330,
      trousers: 0x2d353b,
      boots: 0x242a2d,
      skin: 0xd2aa82,
      hair: 0x242522,
      hairPin: 0x8f7959,
      eye: 0x272c2f,
      mouth: 0x78504a,
      outline: 0x222c34,
      strap: 0x493a31,
      satchel: 0x6f5941,
      pouchFlap: 0x46372b,
    },
  },
  musician: {
    x: 390,
    y: 915,
    scale: 0.94,
    badge: 0x456d75,
    palette: {
      robe: 0x52767b,
      robeDark: 0x344f55,
      robeLight: 0x78999d,
      accent: 0xc5aa72,
      collar: 0xd8ddd0,
      sash: 0x3f4847,
      trousers: 0x2d3d40,
      boots: 0x222e31,
      skin: 0xd6b18c,
      hair: 0x25292a,
      hairPin: 0x9a805c,
      eye: 0x253135,
      mouth: 0x81594f,
      outline: 0x253a3f,
      strap: 0x4c4036,
      satchel: 0x74604a,
      pouchFlap: 0x4a3c31,
    },
  },
  mentor: {
    x: 955,
    y: 905,
    scale: 1,
    badge: 0x596c59,
    palette: {
      robe: 0x71806e,
      robeDark: 0x4c5b4c,
      robeLight: 0x97a495,
      accent: 0xb89965,
      collar: 0xe9e5d7,
      sash: 0x5d4c39,
      trousers: 0x39443c,
      boots: 0x29312b,
      skin: 0xd1ac86,
      hair: 0xc8c5ba,
      hairPin: 0x9a7a56,
      eye: 0x313831,
      mouth: 0x76544d,
      outline: 0x334035,
      strap: 0x594736,
      satchel: 0x7c674c,
      pouchFlap: 0x51402e,
    },
  },
}

function createCharacterFigure(scene, palette, variant = 'traveler') {
  const root = scene.add.container(0, 0)
  const shadow = scene.add.ellipse(0, 35, 53, 16, 0x26372a, 0.25)
  const body = scene.add.container(0, 0)

  const makeLeg = (x) => {
    const leg = scene.add.container(x, 18)
    const trouser = scene.add.rectangle(0, 0, 9, 23, palette.trousers).setOrigin(0.5, 0)
    const boot = scene.add.ellipse(0, 23, 15, 8, palette.boots)
    leg.add([trouser, boot])
    return leg
  }
  const leftLeg = makeLeg(-8)
  const rightLeg = makeLeg(8)

  const makeArm = (x) => {
    const arm = scene.add.container(x, -7)
    const sleeve = scene.add.rectangle(0, 0, 10, 21, palette.robeDark).setOrigin(0.5, 0)
    const cuff = scene.add.rectangle(0, 17, 11, 6, palette.accent)
    const hand = scene.add.circle(0, 23, 4, palette.skin)
    arm.add([sleeve, cuff, hand])
    return arm
  }
  const leftArm = makeArm(-16)
  const rightArm = makeArm(16)

  const silhouetteBack = []
  if (variant === 'swordsman') {
    const ponytail = scene.add.ellipse(-16, -36, 9, 25, palette.hair).setRotation(0.42)
    silhouetteBack.push(ponytail)
  }
  if (variant === 'mysterious') {
    const cloak = scene.add.graphics()
    cloak.fillStyle(palette.robeDark)
    cloak.fillTriangle(-31, 31, 31, 31, 0, -17)
    const hood = scene.add.circle(0, -32, 24, palette.robeDark)
    silhouetteBack.push(cloak, hood)
  }
  if (variant === 'merchant') {
    const belly = scene.add.ellipse(0, 9, 43, 31, palette.robeDark)
    silhouetteBack.push(belly)
  }
  if (variant === 'constable') {
    const mantle = scene.add.graphics()
    mantle.fillStyle(palette.robeDark)
    mantle.fillTriangle(-27, -5, -10, -15, -8, 12)
    mantle.fillTriangle(27, -5, 10, -15, 8, 12)
    silhouetteBack.push(mantle)
  }
  if (variant === 'mentor') {
    const longRobe = scene.add.graphics()
    longRobe.fillStyle(palette.robeDark)
    longRobe.fillTriangle(-25, 39, 25, 39, 0, -5)
    silhouetteBack.push(longRobe)
  }

  const robe = scene.add.graphics()
  robe.fillStyle(palette.robeDark)
  robe.fillTriangle(-23, 29, 23, 29, 0, -3)
  robe.fillRoundedRect(-17, -16, 34, 40, 12)
  robe.lineStyle(1.5, palette.outline, 0.72)
  robe.strokeRoundedRect(-17, -16, 34, 40, 12)
  robe.fillStyle(palette.robe)
  robe.fillTriangle(-18, 26, 18, 26, 0, 1)
  robe.fillRoundedRect(-14, -14, 28, 32, 10)
  robe.lineStyle(1.2, palette.robeLight, 0.7)
  robe.lineBetween(0, -10, 0, 21)
  robe.lineBetween(-13, 18, 13, 18)

  const sash = scene.add.rectangle(0, 5, 31, 7, palette.sash)
  const sashTail = scene.add.rectangle(10, 13, 5, 16, palette.sash).setOrigin(0.5, 0)
  sashTail.setRotation(-0.15)
  const collar = scene.add.graphics()
  collar.fillStyle(palette.collar)
  collar.fillTriangle(-13, -15, 0, 4, 0, -15)
  collar.fillTriangle(13, -15, 0, 4, 0, -15)

  const satchel = scene.add.container(-19, 8)
  const strap = scene.add.rectangle(5, -10, 4, 28, palette.strap)
  strap.setRotation(-0.55)
  const pouch = scene.add.rectangle(0, 6, 14, 16, palette.satchel)
  pouch.setStrokeStyle(1.2, palette.outline, 0.45)
  const pouchFlap = scene.add.rectangle(0, 1, 14, 6, palette.pouchFlap)
  satchel.add([strap, pouch, pouchFlap])
  satchel.setRotation(-0.08)

  const head = scene.add.container(0, -32)
  const neck = scene.add.rectangle(0, 18, 9, 8, palette.skin)
  const hairBack = scene.add.circle(0, -1, 17, palette.hair)
  const leftEar = scene.add.circle(-12, 1, 4, palette.skin)
  const rightEar = scene.add.circle(12, 1, 4, palette.skin)
  const face = scene.add.ellipse(0, 1, 23, 25, palette.skin)
  const hairTop = scene.add.arc(0, -3, 17, 180, 360, false, palette.hair)
  const fringe = scene.add.graphics()
  fringe.fillStyle(palette.hair)
  fringe.fillTriangle(-13, -5, -2, -11, -5, 4)
  fringe.fillTriangle(-2, -11, 12, -5, 4, 1)
  fringe.fillTriangle(7, -7, 14, 3, 10, -13)
  const bun = scene.add.circle(0, -18, 7, palette.hair)
  const bunBand = scene.add.ellipse(0, -18, 11, 4, palette.accent)
  const hairPin = scene.add.rectangle(9, -18, 14, 2.5, palette.hairPin)
  hairPin.setRotation(-0.28)
  const leftEye = scene.add.circle(-5, 0, 1.4, palette.eye)
  const rightEye = scene.add.circle(5, 0, 1.4, palette.eye)
  const browLeft = scene.add.rectangle(-5, -5, 5, 1.2, palette.hair).setRotation(0.08)
  const browRight = scene.add.rectangle(5, -5, 5, 1.2, palette.hair).setRotation(-0.08)
  const mouth = scene.add.rectangle(0, 8, 4, 1, palette.mouth)
  head.add([
    neck,
    hairBack,
    leftEar,
    rightEar,
    face,
    hairTop,
    fringe,
    bun,
    bunBand,
    hairPin,
    leftEye,
    rightEye,
    browLeft,
    browRight,
    mouth,
  ])

  const tassel = scene.add.container(17, 13)
  const cord = scene.add.rectangle(0, -4, 1.5, 10, palette.accent)
  const knot = scene.add.circle(0, 1, 3, palette.accent)
  const thread1 = scene.add.rectangle(-2, 8, 1.5, 10, palette.accent).setRotation(0.18)
  const thread2 = scene.add.rectangle(2, 8, 1.5, 10, palette.accent).setRotation(-0.18)
  tassel.add([cord, knot, thread1, thread2])

  const accessories = []
  if (variant === 'messenger') {
    const cap = scene.add.rectangle(0, -20, 22, 4, palette.accent)
    const scroll = scene.add.rectangle(-23, 7, 5, 19, 0xe5d3a7).setRotation(0.28)
    const scrollBand = scene.add.rectangle(-23, 7, 6, 3, palette.sash).setRotation(0.28)
    head.add(cap)
    accessories.push(scroll, scrollBand)
  }
  if (variant === 'swordsman') {
    const sheath = scene.add.rectangle(20, 7, 5, 51, 0x303b3b).setRotation(-0.48)
    const swordGuard = scene.add.rectangle(13, -14, 14, 3, palette.accent).setRotation(-0.48)
    const hilt = scene.add.rectangle(9, -21, 4, 15, 0x4d3a2d).setRotation(-0.48)
    const ribbon = scene.add.rectangle(-16, -51, 14, 3, palette.accent).setRotation(-0.28)
    head.add(ribbon)
    accessories.push(sheath, swordGuard, hilt)
  }
  if (variant === 'elder') {
    const cane = scene.add.rectangle(25, 10, 4, 55, 0x6d5137)
    const caneTop = scene.add.circle(25, -18, 5, 0x8b6846)
    const beard = scene.add.graphics()
    beard.fillStyle(palette.hair)
    beard.fillTriangle(-7, 12, 7, 12, 0, 29)
    head.add(beard)
    accessories.push(cane, caneTop)
  }
  if (variant === 'mysterious') {
    const mask = scene.add.rectangle(0, 9, 18, 6, 0x343b49)
    const clasp = scene.add.circle(0, -13, 3, palette.accent)
    head.add([mask, clasp])
  }
  if (variant === 'storyteller') {
    const hat = scene.add.ellipse(0, -22, 31, 7, 0x44392c)
    const hatTop = scene.add.ellipse(0, -26, 19, 10, 0x5d4a35)
    const fan = scene.add.graphics()
    fan.fillStyle(0xd7c69b)
    fan.fillTriangle(-21, 5, -35, -14, -8, -10)
    fan.lineStyle(1, 0x715e43, 0.7)
    fan.lineBetween(-21, 5, -32, -12)
    fan.lineBetween(-21, 5, -23, -13)
    fan.lineBetween(-21, 5, -12, -10)
    head.add([hat, hatTop])
    accessories.push(fan)
  }
  if (variant === 'doctor') {
    const box = scene.add.rectangle(-24, 9, 22, 18, 0x82694b).setStrokeStyle(1.4, 0x4d4337)
    const boxBand = scene.add.rectangle(-24, 5, 22, 4, 0xd8c597)
    const crossV = scene.add.rectangle(-24, 12, 2.5, 7, 0x596f64)
    const crossH = scene.add.rectangle(-24, 12, 7, 2.5, 0x596f64)
    accessories.push(box, boxBand, crossV, crossH)
  }
  if (variant === 'master') {
    const staff = scene.add.rectangle(25, 5, 4, 63, 0x6b5238)
    const staffTop = scene.add.circle(25, -28, 6, 0x8c7049)
    const beard = scene.add.graphics()
    beard.fillStyle(0xd7d4ca)
    beard.fillTriangle(-8, 12, 8, 12, 0, 34)
    head.add(beard)
    accessories.push(staff, staffTop)
  }
  if (variant === 'child') {
    const scarf = scene.add.rectangle(0, -14, 25, 5, palette.accent)
    const basket = scene.add.container(22, 12)
    const basketBody = scene.add.rectangle(0, 5, 20, 13, 0x8b673f)
    const basketRim = scene.add.rectangle(0, -2, 22, 4, 0x5f452d)
    const herb = scene.add.circle(-4, -7, 4, 0x66834f)
    basket.add([basketBody, basketRim, herb])
    accessories.push(scarf, basket)
  }
  if (variant === 'merchant') {
    const hat = scene.add.ellipse(0, -23, 30, 6, 0x5b4230)
    const hatTop = scene.add.ellipse(0, -27, 17, 8, 0x806044)
    const abacus = scene.add.container(-24, 8)
    const frame = scene.add.rectangle(0, 0, 20, 15, 0x7b5637).setStrokeStyle(1.2, 0x3f3328)
    const rod1 = scene.add.rectangle(0, -4, 17, 1, 0xd3c39d)
    const rod2 = scene.add.rectangle(0, 1, 17, 1, 0xd3c39d)
    const rod3 = scene.add.rectangle(0, 6, 17, 1, 0xd3c39d)
    const bead1 = scene.add.circle(-5, -4, 1.6, 0xc29c58)
    const bead2 = scene.add.circle(3, 1, 1.6, 0xc29c58)
    abacus.add([frame, rod1, rod2, rod3, bead1, bead2])
    head.add([hat, hatTop])
    accessories.push(abacus)
  }
  if (variant === 'constable') {
    const cap = scene.add.rectangle(0, -22, 22, 5, 0x343a42)
    const capFin = scene.add.rectangle(0, -28, 7, 7, 0x49515b)
    const token = scene.add.rectangle(18, 7, 12, 15, 0x7c3f35).setStrokeStyle(1.2, 0xc7aa72)
    const blade = scene.add.rectangle(-20, 9, 4, 35, 0x3c4548).setRotation(0.35)
    head.add([cap, capFin])
    accessories.push(token, blade)
  }
  if (variant === 'musician') {
    const qin = scene.add.container(19, 4)
    qin.setRotation(-0.36)
    const caseBody = scene.add.rectangle(0, 0, 13, 58, 0x3e4947).setStrokeStyle(1.3, 0x8c7a58)
    const tie1 = scene.add.rectangle(0, -13, 14, 3, 0x8e7048)
    const tie2 = scene.add.rectangle(0, 16, 14, 3, 0x8e7048)
    qin.add([caseBody, tie1, tie2])
    const musicMark = scene.add.text(-20, -24, '音', {
      fontFamily: 'STSong, Songti SC, serif',
      fontSize: '10px',
      color: '#d8c79f',
    })
    accessories.push(qin, musicMark)
  }
  if (variant === 'mentor') {
    const longBeard = scene.add.graphics()
    longBeard.fillStyle(0xd7d5cc)
    longBeard.fillTriangle(-7, 12, 7, 12, 0, 31)
    const scroll = scene.add.rectangle(-25, 10, 9, 25, 0xd7c69e).setRotation(-0.18)
    const scrollTie = scene.add.rectangle(-25, 10, 10, 3, 0x7a5d3d).setRotation(-0.18)
    const herbBundle = scene.add.container(25, 10)
    const stem1 = scene.add.rectangle(-2, 0, 2, 21, 0x62784e).setRotation(0.2)
    const stem2 = scene.add.rectangle(2, 1, 2, 20, 0x71885c).setRotation(-0.18)
    const leaf1 = scene.add.circle(-5, -8, 4, 0x718f59)
    const leaf2 = scene.add.circle(5, -7, 4, 0x617d4b)
    herbBundle.add([stem1, stem2, leaf1, leaf2])
    head.add(longBeard)
    accessories.push(scroll, scrollTie, herbBundle)
  }

  body.add([
    ...silhouetteBack,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    robe,
    sashTail,
    sash,
    collar,
    satchel,
    head,
    tassel,
    ...accessories,
  ])
  root.add([shadow, body])
  return { root, body, leftLeg, rightLeg, leftArm, rightArm }
}

export class HerbWorldScene extends Phaser.Scene {
  constructor() {
    super('HerbWorldScene')
  }

  init() {
    this.callbacks = this.registry.get('herbWorldCallbacks') || {}
    this.nearbyKey = ''
    this.modalOpen = false
    this.worldState = null
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.setBackgroundColor('#d7ddc7')

    this.drawGround()
    this.createDecor()
    this.createHouse()
    this.createGarden()
    this.createNpcs()
    this.createPlayer()
    this.setupInput()

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    this.cameras.main.setZoom(1.08)
    this.callbacks.onReady?.(this)
  }

  drawGround() {
    this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x8fa582)

    const tile = this.add.graphics()
    tile.fillStyle(0x9caf8b, 0.15)
    for (let y = 0; y < WORLD_HEIGHT; y += 48) {
      for (let x = 0; x < WORLD_WIDTH; x += 48) {
        if ((x / 48 + y / 48) % 3 === 0) tile.fillRect(x, y, 47, 47)
      }
    }

    const path = this.add.graphics()
    path.fillStyle(0xd1bc91, 0.8)
    path.fillRoundedRect(700, 320, 200, 680, 90)
    path.fillRoundedRect(190, 620, 1220, 150, 75)
    path.lineStyle(2, 0x9c865e, 0.28)
    path.strokeRoundedRect(700, 320, 200, 680, 90)

    const pathStones = this.add.graphics()
    pathStones.fillStyle(0xeadcb9, 0.23)
    for (let y = 385; y < 960; y += 70) {
      for (let x = 745 + (y % 3) * 15; x < 875; x += 46) {
        pathStones.fillEllipse(x, y, 24, 10)
      }
    }
  }

  createDecor() {
    this.createPond(200, 310, 250, 125)
    this.createTree(1260, 294, 1.2)
    this.createTree(100, 820, 1.05)
    this.createTree(1470, 800, 1.28)
    this.createTree(285, 520, 0.72)

    const fence = this.add.graphics()
    fence.lineStyle(8, 0x5d533d, 1)
    for (let x = 340; x <= 1120; x += 78) {
      fence.lineBetween(x, 385, x, 455)
    }
    fence.lineBetween(335, 409, 1125, 409)
    fence.lineBetween(335, 433, 1125, 433)

    const obColliders = [
      { x: 200, y: 310, width: 250, height: 125 },
      { x: 1260, y: 294, width: 92, height: 92 },
      { x: 100, y: 820, width: 82, height: 82 },
      { x: 1470, y: 800, width: 94, height: 94 },
    ]
    this.decorColliders = obColliders.map((rect) => this.addCollisionRect(rect))
  }

  createPond(x, y, width, height) {
    const pond = this.add.graphics()
    pond.fillStyle(0x779ca0, 1)
    pond.fillEllipse(x, y, width, height)
    pond.lineStyle(5, 0xc9d5b6, 0.8)
    pond.strokeEllipse(x, y, width, height)
    pond.lineStyle(2, 0xaad1d1, 0.4)
    pond.strokeEllipse(x - 18, y - 5, width * 0.68, height * 0.55)
  }

  createTree(x, y, scale = 1) {
    const tree = this.add.container(x, y)
    const shadow = this.add.ellipse(0, 35, 92, 28, 0x394834, 0.22)
    const trunk = this.add.rectangle(0, 28, 16, 58, 0x6f5338)
    const crown1 = this.add.circle(-22, -5, 42, 0x4f704e)
    const crown2 = this.add.circle(22, -9, 44, 0x557b53)
    const crown3 = this.add.circle(0, -34, 44, 0x638761)
    tree.add([shadow, trunk, crown1, crown2, crown3]).setScale(scale)
    return tree
  }

  createHouse() {
    const house = this.add.graphics()
    house.fillStyle(0xe4d6b6)
    house.fillRect(600, 125, 400, 245)
    house.lineStyle(5, 0x4a523e)
    house.strokeRect(600, 125, 400, 245)
    house.fillStyle(0x3e5743)
    house.fillTriangle(560, 170, 800, 48, 1040, 170)
    house.lineStyle(5, 0x283a2d)
    house.strokeTriangle(560, 170, 800, 48, 1040, 170)
    house.fillStyle(0x6d4d35)
    house.fillRect(754, 265, 92, 105)
    house.fillStyle(0x809a87)
    house.fillRect(640, 205, 80, 65)
    house.fillRect(882, 205, 80, 65)
    house.lineStyle(3, 0x526253)
    house.strokeRect(640, 205, 80, 65)
    house.strokeRect(882, 205, 80, 65)

    this.add.text(800, 330, '药庐', {
      fontFamily: 'STSong, Songti SC, serif',
      fontSize: '26px',
      color: '#27402e',
    }).setOrigin(0.5)

    this.doorZone = this.add.zone(800, 370, 105, 70)
    this.houseCollider = this.addCollisionRect({
      x: 600,
      y: 125,
      width: 400,
      height: 240,
    })
  }

  addCollisionRect({ x, y, width, height }) {
    const invisible = this.add.rectangle(x, y, width, height, 0x000000, 0)
    this.physics.add.existing(invisible, true)
    return invisible
  }

  createGarden() {
    const gardenFrame = this.add.graphics()
    gardenFrame.fillStyle(0x6e573c, 0.96)
    gardenFrame.fillRoundedRect(370, 450, 860, 415, 18)
    gardenFrame.lineStyle(4, 0x4e402e)
    gardenFrame.strokeRoundedRect(370, 450, 860, 415, 18)

    this.plotViews = []
    for (let row = 0; row < PLOT_ROWS; row += 1) {
      for (let column = 0; column < PLOT_COLUMNS; column += 1) {
        const id = row * PLOT_COLUMNS + column
        const x = PLOT_X + column * PLOT_GAP_X
        const y = PLOT_Y + row * PLOT_GAP_Y
        const soil = this.add.rectangle(x, y, 100, 92, 0x8d6e4d).setStrokeStyle(2, 0x705538)
        const plant = this.add.text(x, y - 12, '', {
          fontFamily: 'STSong, Songti SC, serif',
          fontSize: '27px',
          color: '#eef3dd',
          align: 'center',
        }).setOrigin(0.5)
        const name = this.add.text(x, y + 24, '空地', {
          fontFamily: '"Microsoft YaHei", sans-serif',
          fontSize: '13px',
          color: '#e7d8bd',
        }).setOrigin(0.5)
        const stateText = this.add.text(x, y - 37, '', {
          fontFamily: 'DM Mono, monospace',
          fontSize: '12px',
          color: '#fff1bb',
        }).setOrigin(0.5)
        const view = { id, x, y, soil, plant, name, stateText }
        this.plotViews.push(view)
        soil.setInteractive({ useHandCursor: true })
        soil.on('pointerdown', () => this.activatePlot(id))
      }
    }
  }

  createNpcs() {
    this.npcViews = new Map()
    for (const patient of patients) {
      const visual = NPC_VISUALS[patient.model]
      if (!visual) continue
      const character = createCharacterFigure(this, visual.palette, patient.model)
      character.root.setScale(visual.scale)
      const label = this.add.text(0, -69, patient.portrait, {
        fontFamily: 'DM Mono, monospace',
        fontSize: '10px',
        color: '#fff4d7',
        backgroundColor: `#${visual.badge.toString(16).padStart(6, '0')}`,
        padding: { x: 7, y: 5 },
      }).setOrigin(0.5)
      const hitArea = this.add
        .rectangle(0, -7, 60, 106, 0x000000, 0)
        .setInteractive({ useHandCursor: true })
      const container = this.add.container(visual.x, visual.y)
      container.add([character.root, label, hitArea])
      container.setDepth(10 + visual.y * 0.001)
      hitArea.on('pointerdown', () => this.activateNpc(patient.id))
      this.npcViews.set(patient.id, {
        container,
        label,
        x: visual.x,
        y: visual.y,
      })
    }
  }

  createPlayer() {
    const character = createCharacterFigure(this, {
      robe: 0x3e6752,
      robeDark: 0x284738,
      robeLight: 0x63846f,
      accent: 0xcdb77f,
      collar: 0xe6dfc9,
      sash: 0x76543c,
      trousers: 0x243e35,
      boots: 0x28312c,
      skin: 0xd7b18c,
      hair: 0x242823,
      hairPin: 0xc7a66d,
      eye: 0x27302a,
      mouth: 0x825a4c,
      outline: 0x1f3028,
      strap: 0x5f4938,
      satchel: 0x8a6949,
      pouchFlap: 0x5c4634,
    })
    this.playerVisual = character.root.setPosition(800, 870).setDepth(20)
    this.playerParts = character
    this.playerFacing = 1

    this.player = this.add.rectangle(800, 870, 24, 22, 0x000000, 0)
    this.physics.add.existing(this.player)
    this.player.body.setCollideWorldBounds(true)
    this.player.body.setSize(24, 22)

    this.physics.add.collider(this.player, this.houseCollider)
    this.physics.add.collider(this.player, this.decorColliders)
  }

  getPlotTarget(view) {
    const plot = this.worldState?.plots.find((item) => item.id === view.id)
    const crop = plot?.crop ? crops[plot.crop] : null
    if (!crop) {
      return {
        type: 'plot',
        id: view.id,
        x: view.x,
        y: view.y,
        label: `播种${crops[this.worldState?.selectedCrop || 'dew'].name}`,
      }
    }
    if (plot.stage >= crop.days) {
      return {
        type: 'plot',
        id: view.id,
        x: view.x,
        y: view.y,
        label: `采收${crop.name}`,
      }
    }
    return {
      type: 'plot',
      id: view.id,
      x: view.x,
      y: view.y,
      label: plot.watered ? `${crop.name}今日已浇水` : `给${crop.name}浇水`,
    }
  }

  activatePlot(id) {
    if (this.modalOpen || !this.player) return
    const view = this.plotViews.find((item) => item.id === id)
    if (!view) return
    const distance = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      view.x,
      view.y,
    )
    if (distance <= 140) this.callbacks.onInteract?.(this.getPlotTarget(view))
  }

  getNpcTarget(patientId) {
    const patient = patients.find((item) => item.id === patientId)
    const view = this.npcViews.get(patientId)
    if (!patient || !view) return null
    return {
      type: 'npc',
      patientId,
      x: view.x,
      y: view.y,
      label: `与${patient.name}交谈`,
    }
  }

  activateNpc(patientId) {
    if (this.modalOpen || !this.player) return
    const target = this.getNpcTarget(patientId)
    if (!target || !this.npcViews.get(patientId).container.visible) return
    const distance = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      target.x,
      target.y,
    )
    if (distance <= 125) this.callbacks.onInteract?.(target)
  }

  setupInput() {
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.W,
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.S,
      Phaser.Input.Keyboard.KeyCodes.D,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.E,
    ])
    this.cursors = this.input.keyboard.createCursorKeys()
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    })
    this.input.keyboard.on('keydown-E', () => {
      if (this.modalOpen || !this.nearby) return
      this.callbacks.onInteract?.(this.nearby)
    })
  }

  setWorldState(state) {
    this.worldState = state
    this.plotViews?.forEach((view) => {
      const plot = state.plots.find((item) => item.id === view.id)
      const crop = plot?.crop ? crops[plot.crop] : null
      const mature = crop && plot.stage >= crop.days
      view.soil.setFillStyle(crop ? 0x866847 : 0x947554)
      view.plant.setText(crop ? crop.sigil : '')
      view.plant.setColor(crop?.color || '#eef3dd')
      view.name.setText(crop?.name || '空地')
      view.stateText.setText(
        mature
          ? '可收获'
          : crop
            ? plot.watered
              ? '已浇水'
              : `${plot.stage}/${crop.days} 日`
            : '',
      )
      view.soil.setStrokeStyle(
        2,
        mature ? Phaser.Display.Color.HexStringToColor(crop.color).color : 0x705538,
      )
    })

    this.npcViews?.forEach((view, patientId) => {
      const patient = patients.find((item) => item.id === patientId)
      const visible =
        patient &&
        patient.day <= state.day &&
        !state.completedCases[patient.id]
      view.container.setVisible(Boolean(visible))
      if (visible) view.label.setText(patient.portrait)
    })

    if (this.player) {
      this.nearbyKey = ''
      this.updateNearby()
    }
  }

  setModalOpen(open) {
    this.modalOpen = open
    this.player?.body.setVelocity(0, 0)
  }

  update() {
    if (!this.player) return
    const speed = 220
    let vx = 0
    let vy = 0

    if (!this.modalOpen) {
      if (this.cursors.left.isDown || this.keys.left.isDown) vx -= 1
      if (this.cursors.right.isDown || this.keys.right.isDown) vx += 1
      if (this.cursors.up.isDown || this.keys.up.isDown) vy -= 1
      if (this.cursors.down.isDown || this.keys.down.isDown) vy += 1
    }

    const vector = new Phaser.Math.Vector2(vx, vy)
    if (vector.lengthSq() > 0) {
      vector.normalize()
      this.player.body.setVelocity(vector.x * speed, vector.y * speed)
      if (Math.abs(vector.x) > Math.abs(vector.y)) {
        this.playerFacing = vector.x < 0 ? -1 : 1
      }
      const phase = this.time.now * 0.014
      const stride = Math.sin(phase)
      this.playerParts.body.y = -Math.abs(stride) * 1.4
      this.playerParts.leftLeg.rotation = stride * 0.16
      this.playerParts.rightLeg.rotation = -stride * 0.16
      this.playerParts.leftArm.rotation = -stride * 0.12
      this.playerParts.rightArm.rotation = stride * 0.12
    } else {
      this.player.body.setVelocity(0, 0)
      this.playerParts.body.y = Math.sin(this.time.now * 0.0024) * 0.7
      this.playerParts.leftLeg.rotation *= 0.78
      this.playerParts.rightLeg.rotation *= 0.78
      this.playerParts.leftArm.rotation *= 0.78
      this.playerParts.rightArm.rotation *= 0.78
    }

    this.playerVisual.setPosition(this.player.x, this.player.y)
    this.playerVisual.setScale(this.playerFacing, 1)
    this.playerVisual.setDepth(20 + this.player.y * 0.001)
    this.updateNearby()
  }

  updateNearby() {
    const candidates = []
    for (const view of this.plotViews) {
      candidates.push(this.getPlotTarget(view))
    }
    for (const [patientId, view] of this.npcViews) {
      if (view.container.visible) candidates.push(this.getNpcTarget(patientId))
    }
    candidates.push({
      type: 'door',
      x: this.doorZone.x,
      y: this.doorZone.y,
      label: '回屋休息',
    })

    let nearest = null
    let nearestDistance = 90
    for (const candidate of candidates) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        candidate.x,
        candidate.y,
      )
      if (distance < nearestDistance) {
        nearest = candidate
        nearestDistance = distance
      }
    }

    this.plotViews.forEach((view) => {
      view.soil.setAlpha(
        nearest?.type === 'plot' && nearest.id === view.id ? 1 : 0.96,
      )
    })

    const key = nearest
      ? `${nearest.type}-${nearest.id ?? nearest.patientId ?? ''}`
      : ''
    if (key !== this.nearbyKey) {
      this.nearbyKey = key
      this.nearby = nearest
      this.callbacks.onNearby?.(nearest)
    }
  }
}
