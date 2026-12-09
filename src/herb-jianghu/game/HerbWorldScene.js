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

function createCharacterFigure(scene, palette) {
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

  body.add([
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
    this.createNpc()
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

  createNpc() {
    this.npc = this.add.container(1265, 690)
    const traveler = createCharacterFigure(this, {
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
    })
    traveler.root.setScale(0.94)
    this.npcLabel = this.add.text(0, -67, '顾', {
      fontFamily: 'DM Mono, monospace',
      fontSize: '10px',
      color: '#fff4d7',
      backgroundColor: '#9d4833',
      padding: { x: 7, y: 5 },
    }).setOrigin(0.5)
    this.npc.add([traveler.root, this.npcLabel])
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

    const patient = patients.find(
      (item) =>
        item.day <= state.day &&
        item.id === state.selectedCase &&
        !state.completedCases[item.id],
    )
    this.npc?.setVisible(Boolean(patient))
    if (patient) this.npcLabel?.setText(patient.portrait)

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
    if (this.npc?.visible) {
      candidates.push({
        type: 'npc',
        x: this.npc.x,
        y: this.npc.y,
        label: '与来客交谈',
      })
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

    const key = nearest ? `${nearest.type}-${nearest.id || ''}` : ''
    if (key !== this.nearbyKey) {
      this.nearbyKey = key
      this.nearby = nearest
      this.callbacks.onNearby?.(nearest)
    }
  }
}
