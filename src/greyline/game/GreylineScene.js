import Phaser from 'phaser'

const WORLD_WIDTH = 1800
const WORLD_HEIGHT = 1200
const REQUIRED_LOOT = 2
const MISSION_SECONDS = 120

const wallRects = [
  [0, 0, 1800, 28],
  [0, 1172, 1800, 28],
  [0, 0, 28, 505],
  [0, 695, 28, 505],
  [1772, 0, 28, 505],
  [1772, 695, 28, 505],

  [250, 145, 410, 22],
  [250, 145, 22, 355],
  [250, 478, 160, 22],
  [500, 478, 160, 22],
  [638, 145, 22, 165],
  [638, 390, 22, 110],

  [1045, 145, 455, 22],
  [1045, 145, 22, 170],
  [1045, 395, 22, 105],
  [1045, 478, 160, 22],
  [1295, 478, 205, 22],
  [1478, 145, 22, 175],
  [1478, 400, 22, 100],

  [250, 720, 410, 22],
  [250, 720, 22, 320],
  [250, 1018, 155, 22],
  [495, 1018, 165, 22],
  [638, 720, 22, 175],
  [638, 975, 22, 65],

  [1045, 720, 455, 22],
  [1045, 720, 22, 180],
  [1045, 980, 22, 60],
  [1045, 1018, 180, 22],
  [1315, 1018, 185, 22],
  [1478, 720, 22, 165],
  [1478, 965, 22, 75],

  [745, 355, 115, 32],
  [930, 726, 120, 30],
  [1285, 610, 36, 105],
  [420, 585, 135, 30],
]

const corePositions = [
  { x: 410, y: 300, room: 'ARCHIVE' },
  { x: 580, y: 420, room: 'ARCHIVE' },
  { x: 1170, y: 265, room: 'LAB' },
  { x: 1400, y: 420, room: 'LAB' },
  { x: 480, y: 880, room: 'STORAGE' },
  { x: 1220, y: 905, room: 'SECURITY' },
]

const hidePositions = [
  { x: 585, y: 235, label: '档案柜' },
  { x: 1100, y: 430, label: '设备柜' },
  { x: 580, y: 915, label: '储物柜' },
  { x: 1380, y: 930, label: '保安台' },
]

const exitPositions = [
  { x: 62, y: 600, label: 'EXIT A' },
  { x: 1738, y: 600, label: 'EXIT B' },
]

const guardRoutes = [
  [
    { x: 820, y: 275 },
    { x: 970, y: 275 },
    { x: 970, y: 610 },
    { x: 780, y: 610 },
    { x: 780, y: 275 },
  ],
  [
    { x: 330, y: 260 },
    { x: 580, y: 260 },
    { x: 580, y: 420 },
    { x: 330, y: 420 },
  ],
  [
    { x: 1130, y: 820 },
    { x: 1430, y: 820 },
    { x: 1430, y: 960 },
    { x: 1130, y: 960 },
  ],
]

function generateTexture(scene, key, draw, width = 48, height = 48) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false })
  draw(graphics)
  graphics.generateTexture(key, width, height)
  graphics.destroy()
}

function angleDifference(a, b) {
  return Math.abs(Phaser.Math.Angle.Wrap(a - b))
}

export class GreylineScene extends Phaser.Scene {
  constructor() {
    super('GreylineScene')
  }

  init() {
    const sceneData = this.registry.get('sceneData')
    this.callbacks = sceneData || {}
    this.startedAt = this.time.now
    this.timeLeft = MISSION_SECONDS
    this.loot = 0
    this.weight = 0
    this.noise = 0
    this.logs = ['行动开始：先找到数据核心。']
    this.interaction = ''
    this.hidden = false
    this.hiddenSpot = null
    this.finished = false
    this.pausedGame = false
    this.lastFootstep = 0
    this.stateTimer = 0
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.createTextures()
    this.drawWorld()
    this.createWalls()
    this.createInteractables()
    this.createPlayer()
    this.createGuards()
    this.setupInput()

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    this.cameras.main.setZoom(0.79)
    this.cameras.main.setBackgroundColor('#070a09')

    this.emitState()
  }

  createTextures() {
    generateTexture(this, 'wall-tile', (graphics) => {
      graphics.fillStyle(0x171c18)
      graphics.fillRect(0, 0, 24, 24)
      graphics.lineStyle(1, 0x3d473a, 0.8)
      graphics.strokeRect(0, 0, 24, 24)
      graphics.lineStyle(1, 0x5f6f58, 0.22)
      graphics.lineBetween(0, 12, 24, 12)
    }, 24, 24)

    generateTexture(this, 'agent', (graphics) => {
      graphics.fillStyle(0x090b09)
      graphics.fillCircle(24, 24, 15)
      graphics.lineStyle(2, 0xd9ff65, 1)
      graphics.strokeCircle(24, 24, 14)
      graphics.lineStyle(2, 0xd9ff65, 0.85)
      graphics.lineBetween(24, 24, 24, 7)
      graphics.fillStyle(0xd9ff65)
      graphics.fillCircle(24, 24, 3)
    })

    generateTexture(this, 'guard', (graphics) => {
      graphics.fillStyle(0x160d0b)
      graphics.fillCircle(24, 24, 15)
      graphics.lineStyle(2, 0xff8a65, 1)
      graphics.strokeCircle(24, 24, 14)
      graphics.fillStyle(0xff8a65)
      graphics.fillTriangle(24, 9, 18, 22, 30, 22)
    })
  }

  drawWorld() {
    this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x0b0f0c)

    const grid = this.add.graphics()
    grid.lineStyle(1, 0x8d9a82, 0.055)
    for (let x = 0; x <= WORLD_WIDTH; x += 48) grid.lineBetween(x, 0, x, WORLD_HEIGHT)
    for (let y = 0; y <= WORLD_HEIGHT; y += 48) grid.lineBetween(0, y, WORLD_WIDTH, y)

    const roomFills = [
      [250, 145, 410, 355, 0x111711],
      [1045, 145, 455, 355, 0x12150f],
      [250, 720, 410, 320, 0x10150f],
      [1045, 720, 455, 320, 0x17110f],
    ]
    for (const [x, y, width, height, color] of roomFills) {
      this.add.rectangle(x + width / 2, y + height / 2, width, height, color, 0.7)
    }

    const corridor = this.add.graphics()
    corridor.lineStyle(1, 0xd9ff65, 0.09)
    corridor.lineBetween(90, 600, 1710, 600)
    corridor.lineBetween(900, 178, 900, 1080)
    corridor.lineBetween(842, 600, 842, 1080)

    const labels = [
      ['ARCHIVE', 455, 205],
      ['RESEARCH LAB', 1270, 205],
      ['COLD STORAGE', 455, 780],
      ['SECURITY', 1270, 780],
      ['CENTRAL HALL', 890, 545],
    ]
    labels.forEach(([text, x, y]) => {
      this.add.text(x, y, text, {
        fontFamily: 'DM Mono',
        fontSize: '10px',
        color: '#667061',
        letterSpacing: 2,
      }).setOrigin(0.5).setDepth(1)
    })

    this.add.text(72, 570, 'EXIT A', {
      fontFamily: 'DM Mono',
      fontSize: '9px',
      color: '#d9ff65',
    }).setDepth(5)
    this.add.text(1665, 570, 'EXIT B', {
      fontFamily: 'DM Mono',
      fontSize: '9px',
      color: '#d9ff65',
    }).setDepth(5)
  }

  createWalls() {
    this.wallGroup = this.physics.add.staticGroup()
    this.wallRects = wallRects.map(([x, y, width, height]) => {
      const wall = this.wallGroup
        .create(x + width / 2, y + height / 2, 'wall-tile')
        .setDisplaySize(width, height)
        .refreshBody()
      wall.setDepth(3)
      return new Phaser.Geom.Rectangle(x, y, width, height)
    })
  }

  createInteractables() {
    this.cores = corePositions.map((position, index) => this.createCore(position, index))
    this.hideSpots = hidePositions.map((position) => this.createHideSpot(position))
    this.exits = exitPositions.map((position) => this.createExit(position))
  }

  createCore(position, index) {
    const container = this.add.container(position.x, position.y).setDepth(6)
    const outer = this.add.rectangle(0, 0, 29, 29, 0x10150f).setStrokeStyle(1, 0xd9ff65)
    const inner = this.add.rectangle(0, 0, 10, 10, 0xd9ff65).setAngle(45)
    const label = this.add.text(0, 25, `CORE 0${index + 1}`, {
      fontFamily: 'DM Mono',
      fontSize: '7px',
      color: '#8e9b83',
    }).setOrigin(0.5)
    container.add([outer, inner, label])
    this.tweens.add({
      targets: inner,
      alpha: 0.35,
      duration: 950 + index * 170,
      yoyo: true,
      repeat: -1,
    })
    return { ...position, container, collected: false, index }
  }

  createHideSpot(position) {
    const container = this.add.container(position.x, position.y).setDepth(4)
    const outer = this.add.rectangle(0, 0, 42, 24, 0x0a0d0b, 0.85).setStrokeStyle(1, 0x53604d)
    const slit = this.add.line(0, 0, -13, 0, 13, 0, 0x65735d).setLineWidth(1)
    const label = this.add.text(0, 18, 'HIDE', {
      fontFamily: 'DM Mono',
      fontSize: '6px',
      color: '#4f5849',
    }).setOrigin(0.5)
    container.add([outer, slit, label])
    return { ...position, container }
  }

  createExit(position) {
    const container = this.add.container(position.x, position.y).setDepth(5)
    const ring = this.add.circle(0, 0, 26, 0x0c110d, 0.8).setStrokeStyle(2, 0xd9ff65, 0.8)
    const inner = this.add.circle(0, 0, 10, 0xd9ff65, 0.15)
    const text = this.add.text(0, 36, position.label, {
      fontFamily: 'DM Mono',
      fontSize: '7px',
      color: '#d9ff65',
    }).setOrigin(0.5)
    container.add([ring, inner, text])
    this.tweens.add({
      targets: ring,
      scale: 1.16,
      alpha: 0.45,
      yoyo: true,
      repeat: -1,
      duration: 1200,
    })
    return { ...position, container }
  }

  createPlayer() {
    this.player = this.physics.add.sprite(900, 1080, 'agent').setDepth(9)
    this.player.setCircle(14, 10, 10)
    this.player.setCollideWorldBounds(true)
    this.playerShadow = this.add.ellipse(900, 1090, 34, 14, 0x000000, 0.3).setDepth(7)
    this.physics.add.collider(this.player, this.wallGroup)
  }

  createGuards() {
    this.guards = guardRoutes.map((route, index) => {
      const sprite = this.physics.add.sprite(route[0].x, route[0].y, 'guard').setDepth(8)
      sprite.setCircle(13, 11, 11)
      sprite.setCollideWorldBounds(true)
      this.physics.add.collider(sprite, this.wallGroup)
      const marker = this.add.text(sprite.x, sprite.y - 32, 'PATROL', {
        fontFamily: 'DM Mono',
        fontSize: '7px',
        color: '#747d6e',
      }).setOrigin(0.5).setDepth(10)
      return {
        sprite,
        marker,
        route,
        patrolIndex: 1,
        state: 'patrol',
        suspicion: 0,
        investigateTarget: null,
        lastSeen: null,
        unseenTime: 0,
        searchTime: 0,
        facing: 0,
        id: index + 1,
      }
    })
    this.visionGraphics = this.add.graphics().setDepth(4)
  }

  setupInput() {
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      sprint: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      crouch: Phaser.Input.Keyboard.KeyCodes.C,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
    })
    this.input.keyboard.on('keydown-E', () => this.interact())
    this.input.keyboard.on('keydown-P', () => this.togglePause())
  }

  update(time, delta) {
    if (this.finished || this.pausedGame) return

    const dt = delta / 1000
    this.timeLeft -= dt
    if (this.timeLeft <= 0) {
      this.finish('failure', '约定撤离窗口已经关闭。')
      return
    }

    this.updatePlayer(dt)
    this.updateInteraction()
    this.updateGuards(dt)
    this.drawVision()
    this.updateCameraAndProps()

    this.stateTimer += delta
    if (this.stateTimer >= 100) {
      this.stateTimer = 0
      this.emitState()
    }
  }

  updatePlayer(dt) {
    if (this.hidden) {
      this.player.body.setVelocity(0)
      this.noise = 0
      return
    }

    const direction = new Phaser.Math.Vector2(
      Number(this.keys.right.isDown) - Number(this.keys.left.isDown),
      Number(this.keys.down.isDown) - Number(this.keys.up.isDown),
    )

    if (direction.lengthSq() > 0) {
      direction.normalize()
      const crouching = this.keys.crouch.isDown
      const sprinting = this.keys.sprint.isDown && !crouching
      const speed = crouching ? 82 : sprinting ? 245 : 150
      this.player.body.setVelocity(direction.x * speed, direction.y * speed)
      this.player.setRotation(Math.atan2(direction.y, direction.x) + Math.PI / 2)
      this.noise = Phaser.Math.Linear(
        this.noise,
        crouching ? 17 : sprinting ? 95 : 43,
        Math.min(1, dt * 8),
      )

      if (this.time.now - this.lastFootstep > (sprinting ? 360 : 620)) {
        this.lastFootstep = this.time.now
        const radius = crouching ? 80 : sprinting ? 330 : 190
        this.emitNoise(this.player.x, this.player.y, radius)
      }
    } else {
      this.player.body.setVelocity(0)
      this.noise = Phaser.Math.Linear(this.noise, 0, Math.min(1, dt * 9))
    }
  }

  emitNoise(x, y, radius) {
    this.hearNoise(x, y, radius)
    const ring = this.add.circle(x, y, 16, 0xd9ff65, 0)
      .setStrokeStyle(1, 0xd9ff65, 0.4)
      .setDepth(3)
    this.tweens.add({
      targets: ring,
      radius,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    })
  }

  hearNoise(x, y, radius) {
    for (const guard of this.guards) {
      if (guard.state === 'chase') continue
      const distance = Phaser.Math.Distance.Between(guard.sprite.x, guard.sprite.y, x, y)
      if (distance <= radius) {
        guard.investigateTarget = new Phaser.Math.Vector2(
          x + Phaser.Math.Between(-25, 25),
          y + Phaser.Math.Between(-25, 25),
        )
        guard.state = 'investigate'
        guard.suspicion = Math.max(guard.suspicion, 0.2)
      }
    }
  }

  canSeePlayer(guard) {
    if (this.hidden) return false
    const distance = Phaser.Math.Distance.Between(
      guard.sprite.x,
      guard.sprite.y,
      this.player.x,
      this.player.y,
    )
    const crouching = this.keys.crouch.isDown
    const range = crouching ? 220 : 305
    if (distance > range) return false

    const targetAngle = Math.atan2(
      this.player.y - guard.sprite.y,
      this.player.x - guard.sprite.x,
    )
    if (angleDifference(targetAngle, guard.facing) > 0.92) return false

    const line = new Phaser.Geom.Line(
      guard.sprite.x,
      guard.sprite.y,
      this.player.x,
      this.player.y,
    )
    return !this.wallRects.some((rect) =>
      Phaser.Geom.Intersects.LineToRectangle(line, rect),
    )
  }

  updateGuards(dt) {
    for (const guard of this.guards) {
      const visible = this.canSeePlayer(guard)

      if (visible) {
        guard.lastSeen = new Phaser.Math.Vector2(this.player.x, this.player.y)
        guard.unseenTime = 0
        guard.suspicion = Math.min(1, guard.suspicion + dt * (1.15 + guard.id * 0.08))
        if (guard.suspicion >= 0.58) guard.state = 'chase'
      } else {
        guard.unseenTime += dt
        guard.suspicion = Math.max(0, guard.suspicion - dt * 0.2)
      }

      if (guard.state === 'chase') {
        if (visible && guard.lastSeen) {
          this.moveGuard(guard, guard.lastSeen.x, guard.lastSeen.y, 142)
        } else if (guard.unseenTime > 1.7) {
          guard.state = 'investigate'
          guard.investigateTarget = guard.lastSeen || new Phaser.Math.Vector2(
            this.player.x,
            this.player.y,
          )
          guard.suspicion = 0.42
        }

        const catchDistance = Phaser.Math.Distance.Between(
          guard.sprite.x,
          guard.sprite.y,
          this.player.x,
          this.player.y,
        )
        if (catchDistance < 31 && !this.hidden) {
          this.finish('failure', '守卫在中央走廊截住了你，携带物资全部丢失。')
          return
        }
      } else if (guard.state === 'investigate') {
        const target = guard.investigateTarget
        if (!target) {
          guard.state = 'search'
          guard.searchTime = 1.7
          continue
        }
        this.moveGuard(guard, target.x, target.y, 102)
        if (Phaser.Math.Distance.Between(guard.sprite.x, guard.sprite.y, target.x, target.y) < 22) {
          guard.state = 'search'
          guard.searchTime = 2.1
        }
      } else if (guard.state === 'search') {
        guard.sprite.body.setVelocity(0)
        guard.searchTime -= dt
        if (visible) {
          guard.state = 'chase'
        } else if (guard.searchTime <= 0) {
          guard.state = 'patrol'
          guard.investigateTarget = null
          guard.suspicion = Math.max(0, guard.suspicion - 0.2)
        }
      } else {
        guard.state = 'patrol'
        if (guard.suspicion >= 0.28 && guard.lastSeen) {
          guard.state = 'investigate'
          guard.investigateTarget = guard.lastSeen
        } else {
          const target = guard.route[guard.patrolIndex]
          this.moveGuard(guard, target.x, target.y, 72)
          if (Phaser.Math.Distance.Between(guard.sprite.x, guard.sprite.y, target.x, target.y) < 17) {
            guard.patrolIndex = (guard.patrolIndex + 1) % guard.route.length
          }
        }
      }

      const velocity = guard.sprite.body.velocity
      if (velocity.lengthSq() > 1) {
        guard.facing = Math.atan2(velocity.y, velocity.x)
        guard.sprite.setRotation(guard.facing + Math.PI / 2)
      }
      guard.marker.setText(guard.state.toUpperCase())
      guard.marker.setPosition(guard.sprite.x, guard.sprite.y - 31)
      guard.marker.setColor(
        guard.state === 'chase'
          ? '#ff654f'
          : guard.state === 'investigate' || guard.state === 'search'
            ? '#ffb26b'
            : '#747d6e',
      )
    }
  }

  moveGuard(guard, x, y, speed) {
    this.physics.moveTo(guard.sprite, x, y, speed)
  }

  drawVision() {
    const graphics = this.visionGraphics
    graphics.clear()
    for (const guard of this.guards) {
      const range = guard.state === 'chase' ? 345 : 270
      const half = 0.78
      const color = guard.state === 'chase' ? 0xff654f : guard.state === 'patrol' ? 0xd9ff65 : 0xffb26b
      const points = [{ x: guard.sprite.x, y: guard.sprite.y }]
      for (let i = 0; i <= 18; i += 1) {
        const angle = guard.facing - half + (half * 2 * i) / 18
        const dx = Math.cos(angle)
        const dy = Math.sin(angle)
        let distance = range
        for (const rect of this.wallRects) {
          const hit = this.rayRectDistance(guard.sprite.x, guard.sprite.y, dx, dy, rect)
          if (hit !== null) distance = Math.min(distance, hit)
        }
        points.push({
          x: guard.sprite.x + dx * distance,
          y: guard.sprite.y + dy * distance,
        })
      }
      graphics.fillStyle(color, guard.state === 'chase' ? 0.075 : 0.035)
      graphics.lineStyle(1, color, 0.16)
      graphics.beginPath()
      graphics.moveTo(points[0].x, points[0].y)
      points.slice(1).forEach((point) => graphics.lineTo(point.x, point.y))
      graphics.closePath()
      graphics.fillPath()
      graphics.strokePath()
    }
  }

  rayRectDistance(originX, originY, dirX, dirY, rect) {
    const invX = dirX === 0 ? Number.POSITIVE_INFINITY : 1 / dirX
    const invY = dirY === 0 ? Number.POSITIVE_INFINITY : 1 / dirY
    let tx1 = (rect.x - originX) * invX
    let tx2 = (rect.x + rect.width - originX) * invX
    let ty1 = (rect.y - originY) * invY
    let ty2 = (rect.y + rect.height - originY) * invY
    const txMin = Math.min(tx1, tx2)
    const txMax = Math.max(tx1, tx2)
    const tyMin = Math.min(ty1, ty2)
    const tyMax = Math.max(ty1, ty2)
    const tMin = Math.max(txMin, tyMin)
    const tMax = Math.min(txMax, tyMax)
    return tMax >= Math.max(0, tMin) && tMin > 0 ? tMin : null
  }

  updateInteraction() {
    if (this.hidden) {
      this.interaction = '离开藏身处'
      return
    }

    let nearest = null
    let nearestDistance = Infinity
    for (const core of this.cores) {
      if (core.collected) continue
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, core.x, core.y)
      if (distance < 48 && distance < nearestDistance) {
        nearest = { type: 'core', item: core, text: `回收数据核心 0${core.index + 1}` }
        nearestDistance = distance
      }
    }
    for (const spot of this.hideSpots) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, spot.x, spot.y)
      if (distance < 45 && distance < nearestDistance) {
        nearest = { type: 'hide', item: spot, text: `躲入${spot.label}` }
        nearestDistance = distance
      }
    }
    for (const exit of this.exits) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, exit.x, exit.y)
      if (distance < 58 && distance < nearestDistance) {
        nearest = { type: 'exit', item: exit, text: `从 ${exit.label} 撤离` }
        nearestDistance = distance
      }
    }
    this.nearestInteraction = nearest
    this.interaction = nearest?.text || ''
  }

  interact() {
    if (this.finished || this.pausedGame) return
    if (this.hidden) {
      this.hidden = false
      this.hiddenSpot = null
      this.player.setAlpha(1)
      this.addLog('你离开了藏身处。')
      this.emitState()
      return
    }

    const interaction = this.nearestInteraction
    if (!interaction) return

    if (interaction.type === 'core') {
      interaction.item.collected = true
      interaction.item.container.destroy()
      this.loot += 1
      this.weight += 1.6
      this.emitNoise(interaction.item.x, interaction.item.y, 430)
      this.addLog(`回收 CORE 0${interaction.item.index + 1}。声音惊动了附近守卫。`)
    } else if (interaction.type === 'hide') {
      this.hidden = true
      this.hiddenSpot = interaction.item
      this.player.setPosition(interaction.item.x, interaction.item.y)
      this.player.setAlpha(0.22)
      this.player.body.setVelocity(0)
      this.addLog(`你躲进了${interaction.item.label}。`)
    } else if (interaction.type === 'exit') {
      if (this.loot >= REQUIRED_LOOT) {
        const score = this.loot * 400 + Math.round(this.timeLeft * 5)
        this.finish(
          'success',
          `你从 ${interaction.item.label} 撤离，带回了 ${this.loot} 枚数据核心。`,
          score,
        )
      } else {
        this.addLog(`还差 ${REQUIRED_LOOT - this.loot} 枚核心，现在撤离将失去任务资格。`)
      }
    }
    this.emitState()
  }

  updateCameraAndProps() {
    this.playerShadow.setPosition(this.player.x, this.player.y + 10)
    this.playerShadow.setScale(this.player.scaleX, this.player.scaleY)

    for (const core of this.cores) {
      if (core.collected) continue
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, core.x, core.y)
      core.container.setScale(distance < 60 ? 1.14 : 1)
    }
    for (const exit of this.exits) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, exit.x, exit.y)
      exit.container.setScale(distance < 75 ? 1.15 : 1)
    }
  }

  emitState() {
    const alert = this.guards?.some((guard) => guard.state === 'chase')
      ? 'DANGER'
      : this.guards?.some((guard) => guard.state === 'investigate' || guard.state === 'search')
        ? 'SEARCHING'
        : 'QUIET'

    this.callbacks?.onState?.({
      timeLeft: Math.max(0, this.timeLeft),
      loot: this.loot,
      requiredLoot: REQUIRED_LOOT,
      weight: this.weight,
      noise: Math.round(this.noise),
      alert,
      interaction: this.interaction,
      guards: (this.guards || []).map((guard) => ({
        id: guard.id,
        state: guard.state,
      })),
      logs: [...this.logs],
    })
  }

  addLog(message) {
    this.logs.push(message)
    this.logs = this.logs.slice(-6)
  }

  togglePause() {
    if (this.finished) return
    this.pausedGame = !this.pausedGame
    if (this.pausedGame) this.physics.pause()
    else this.physics.resume()
    this.callbacks?.onPauseChange?.(this.pausedGame)
    this.emitState()
  }

  finish(type, reason, specifiedScore) {
    if (this.finished) return
    this.finished = true
    this.physics.pause()
    this.player.body.setVelocity(0)
    const score = specifiedScore || this.loot * 400 + Math.round(Math.max(0, this.timeLeft) * 5)
    this.callbacks?.onEnd?.({
      type,
      reason,
      loot: this.loot,
      timeLeft: Math.max(0, this.timeLeft),
      score,
    })
  }
}
