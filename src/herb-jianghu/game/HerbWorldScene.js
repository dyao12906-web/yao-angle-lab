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

function createTexture(scene, key, width, height, draw) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false })
  draw(graphics)
  graphics.generateTexture(key, width, height)
  graphics.destroy()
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
        this.plotViews.push({ id, x, y, soil, plant, name, stateText })
      }
    }
  }

  createNpc() {
    this.npc = this.add.container(1265, 690)
    const shadow = this.add.ellipse(0, 33, 48, 17, 0x354330, 0.25)
    const body = this.add.ellipse(0, 10, 36, 63, 0x8f4b38)
    const head = this.add.circle(0, -30, 17, 0xd2ac83)
    const hair = this.add.arc(0, -35, 18, 180, 360, false, 0x2b2721)
    this.npcLabel = this.add.text(0, -67, '顾', {
      fontFamily: 'DM Mono, monospace',
      fontSize: '10px',
      color: '#fff4d7',
      backgroundColor: '#9d4833',
      padding: { x: 7, y: 5 },
    }).setOrigin(0.5)
    this.npc.add([shadow, body, head, hair, this.npcLabel])
  }

  createPlayer() {
    createTexture(this, 'herb-player', 54, 72, (graphics) => {
      graphics.fillStyle(0x2d4233)
      graphics.fillCircle(27, 20, 14)
      graphics.fillStyle(0xd4b390)
      graphics.fillCircle(27, 18, 11)
      graphics.fillStyle(0x23382b)
      graphics.fillTriangle(27, 61, 8, 38, 46, 38)
      graphics.fillStyle(0xe4ddca)
      graphics.fillRect(22, 30, 10, 23)
    })

    this.player = this.physics.add.sprite(800, 870, 'herb-player')
    this.player.setCollideWorldBounds(true)
    this.player.body.setSize(28, 28)
    this.player.body.setOffset(13, 33)
    this.player.setDepth(20)
    this.playerShadow = this.add.ellipse(800, 908, 34, 14, 0x273326, 0.23).setDepth(19)

    this.physics.add.collider(this.player, this.houseCollider)
    this.physics.add.collider(this.player, this.decorColliders)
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
        this.player.setFlipX(vector.x < 0)
      }
      this.player.setAngle(Math.sin(this.time.now * 0.015) * 1.2)
    } else {
      this.player.body.setVelocity(0, 0)
      this.player.setAngle(0)
    }

    this.playerShadow.setPosition(this.player.x, this.player.y + 38)
    this.updateNearby()
  }

  updateNearby() {
    const candidates = []
    for (const view of this.plotViews) {
      candidates.push({
        type: 'plot',
        id: view.id,
        x: view.x,
        y: view.y,
        label: '查看药圃',
      })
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
