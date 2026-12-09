import * as THREE from 'three'
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js'

const WORLD_WIDTH = 48
const WORLD_DEPTH = 40
const REQUIRED_CORES = 2
const MISSION_SECONDS = 150

const lootTypes = {
  chip: {
    label: '数据芯片',
    value: 300,
    weight: 0.8,
    color: 0xd9ff65,
    signal: 0,
  },
  module: {
    label: '服务器模块',
    value: 550,
    weight: 1.8,
    color: 0xffb36b,
    signal: 4.6,
  },
  vault: {
    label: '加密核心',
    value: 850,
    weight: 2.8,
    color: 0xff654f,
    signal: 3.2,
  },
}

const wallDefs = [
  { x: 0, z: -19.75, sx: 48, sz: 0.5 },
  { x: 0, z: 19.75, sx: 48, sz: 0.5 },
  { x: -23.75, z: -11, sx: 0.5, sz: 17.5 },
  { x: -23.75, z: 11, sx: 0.5, sz: 17.5 },
  { x: 23.75, z: -11, sx: 0.5, sz: 17.5 },
  { x: 23.75, z: 11, sx: 0.5, sz: 17.5 },

  { x: -9, z: -15, sx: 0.35, sz: 9 },
  { x: -9, z: -4.5, sx: 0.35, sz: 5 },
  { x: 9, z: -15, sx: 0.35, sz: 9 },
  { x: 9, z: -4.5, sx: 0.35, sz: 5 },
  { x: -16.5, z: -9.5, sx: 14.5, sz: 0.35 },
  { x: -20.5, z: -5, sx: 6.5, sz: 0.35 },
  { x: -12.5, z: -5, sx: 6.5, sz: 0.35 },
  { x: 16.5, z: -9.5, sx: 14.5, sz: 0.35 },
  { x: 12.5, z: -5, sx: 6.5, sz: 0.35 },
  { x: 20.5, z: -5, sx: 6.5, sz: 0.35 },

  { x: -9, z: 14, sx: 0.35, sz: 11 },
  { x: -9, z: 4, sx: 0.35, sz: 4 },
  { x: 9, z: 14, sx: 0.35, sz: 11 },
  { x: 9, z: 4, sx: 0.35, sz: 4 },
  { x: -16.5, z: 8, sx: 14.5, sz: 0.35 },
  { x: -20.5, z: 15, sx: 6.5, sz: 0.35 },
  { x: -12.5, z: 15, sx: 6.5, sz: 0.35 },
  { x: 16.5, z: 8, sx: 14.5, sz: 0.35 },
  { x: 12.5, z: 15, sx: 6.5, sz: 0.35 },
  { x: 20.5, z: 15, sx: 6.5, sz: 0.35 },

  { x: -1, z: 1.2, sx: 5.5, sz: 0.55 },
  { x: 14, z: 3, sx: 4.5, sz: 0.55 },
  { x: 3, z: -4.8, sx: 4.5, sz: 0.55 },
]

const corePositions = [
  { x: -15, z: -15, room: 'ARCHIVE', type: 'chip' },
  { x: -12, z: -7, room: 'ARCHIVE', type: 'vault' },
  { x: 14, z: -15, room: 'LAB', type: 'module' },
  { x: 18.5, z: -7, room: 'LAB', type: 'chip' },
  { x: -15, z: 12, room: 'STORAGE', type: 'module' },
  { x: 15, z: 12, room: 'SECURITY', type: 'vault' },
]

const hidePositions = [
  { x: -6.9, z: -3.2, label: '档案柜' },
  { x: 6.9, z: -3.2, label: '设备柜' },
  { x: -6.9, z: 6.2, label: '储物柜' },
  { x: 7.2, z: 12.4, label: '保安柜' },
]

const guardRoutes = [
  [
    new THREE.Vector3(0, 0, -5),
    new THREE.Vector3(6, 0, -5),
    new THREE.Vector3(6, 0, 3),
    new THREE.Vector3(-3, 0, 3),
    new THREE.Vector3(-3, 0, -5),
  ],
  [
    new THREE.Vector3(-14, 0, -2),
    new THREE.Vector3(-14, 0, 5),
    new THREE.Vector3(-20, 0, 5),
    new THREE.Vector3(-20, 0, -2),
  ],
  [
    new THREE.Vector3(14, 0, 5),
    new THREE.Vector3(20, 0, 5),
    new THREE.Vector3(20, 0, 13),
    new THREE.Vector3(14, 0, 13),
  ],
]

const backupRoute = [
  new THREE.Vector3(0, 0, -8),
  new THREE.Vector3(0, 0, 5),
  new THREE.Vector3(-5, 0, 5),
]

const up = new THREE.Vector3(0, 1, 0)

function segmentIntersectsRect(x1, z1, x2, z2, rect) {
  const minX = rect.x
  const maxX = rect.x + rect.width
  const minZ = rect.z
  const maxZ = rect.z + rect.depth
  let t0 = 0
  let t1 = 1
  const dx = x2 - x1
  const dz = z2 - z1
  const p = [-dx, dx, -dz, dz]
  const q = [x1 - minX, maxX - x1, z1 - minZ, maxZ - z1]

  for (let i = 0; i < 4; i += 1) {
    if (Math.abs(p[i]) < 0.00001) {
      if (q[i] < 0) return false
      continue
    }
    const r = q[i] / p[i]
    if (p[i] < 0) t0 = Math.max(t0, r)
    else t1 = Math.min(t1, r)
    if (t0 > t1) return false
  }
  return true
}

function createTextSprite(text, color = '#d9ff65', scale = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const context = canvas.getContext('2d')
  context.fillStyle = 'rgba(5, 8, 6, 0)'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.font = '24px monospace'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = color
  context.fillText(text, 256, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(4.2 * scale, 1.05 * scale, 1)
  return sprite
}

export class ThreeGame {
  constructor(container, callbacks = {}, options = {}) {
    this.container = container
    this.callbacks = callbacks
    this.loadout = options.loadout === 'carrier' ? 'carrier' : 'silent'
    this.paused = false
    this.finished = false
    this.timeLeft = MISSION_SECONDS
    this.loot = 0
    this.lootValue = 0
    this.weight = 0
    this.carriedSignals = []
    this.noise = 0
    this.lastFootstep = 0
    this.keys = {}
    this.interaction = ''
    this.alert = 'QUIET'
    this.logs = ['行动开始：手电可能救你，也会暴露你。']
    this.crouching = false
    this.playerHeight = 1.64
    this.lastStateUpdate = 0
    this.lastTime = performance.now()
    this.signalTimer = 0
    this.radioTimer = 0
    this.backupSpawned = false
    this.stunAmmo = 2
    this.stunCooldown = 0
    this.weaponKick = 0
    this.stunFlashUntil = 0
    this.previousAlert = 'QUIET'
    this.audioContext = null
    this.ambientAudio = null

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x060907)
    this.scene.fog = new THREE.FogExp2(0x060907, 0.026)

    this.camera = new THREE.PerspectiveCamera(
      72,
      container.clientWidth / container.clientHeight,
      0.08,
      90,
    )
    this.camera.position.set(0, this.playerHeight, 16)
    this.camera.rotation.order = 'YXZ'

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.42
    this.renderer.domElement.className = 'g3-canvas'
    container.appendChild(this.renderer.domElement)

    this.controls = new PointerLockControls(this.camera, this.renderer.domElement)
    this.scene.add(this.camera)
    this.controls.pointerSpeed = 0.72
    this.controls.addEventListener('unlock', () => {
      if (!this.finished && !this.paused) this.pause()
    })
    this.controls.addEventListener('lock', () => {
      this.initAudio()
      this.audioContext?.resume?.()
      this.callbacks.onLockChange?.(true)
    })

    this.wallRects = []
    this.cores = []
    this.exits = []
    this.hideSpots = []
    this.guards = []
    this.hidden = false
    this.hideSpot = null
    this.raycaster = new THREE.Raycaster()
    this.clock = new THREE.Clock()

    this.buildWorld()
    this.bindInput()
    this.animate = this.animate.bind(this)
    this.animationFrame = requestAnimationFrame(this.animate)
    this.emitState(true)
  }

  buildWorld() {
    this.addLights()
    this.addWeapon()
    this.addFloor()
    this.addWalls()
    this.addFurniture()
    this.addCores()
    this.addExits()
    this.addHideSpots()
    this.addGuards()
    this.addLabels()
  }

  addLights() {
    this.scene.add(new THREE.HemisphereLight(0xb4c3ab, 0x11150f, 1.35))

    const moon = new THREE.DirectionalLight(0xd0dac9, 1.18)
    moon.position.set(-12, 20, 8)
    this.scene.add(moon)

    const emergency = new THREE.PointLight(0xff704b, 2.8, 13, 1.8)
    emergency.position.set(0, 2.3, -13)
    this.scene.add(emergency)

    this.flashlight = new THREE.SpotLight(0xf1edda, 35, 30, Math.PI / 6.5, 0.55, 0.9)
    this.flashlightTarget = new THREE.Object3D()
    this.flashlight.target = this.flashlightTarget
    this.scene.add(this.flashlight)
    this.scene.add(this.flashlightTarget)

    this.playerLamp = new THREE.PointLight(0xb7c49f, 5, 5.5, 2)
    this.camera.add(this.playerLamp)

    const cameraGlow = new THREE.PointLight(0xd9ff65, 0.6, 3)
    cameraGlow.position.set(0, -0.2, -0.3)
    this.camera.add(cameraGlow)

    const ceilingLights = [
      [-15, 2.8, -13, 0xb7c68e],
      [15, 2.8, -13, 0xb7c68e],
      [-15, 2.8, 12, 0xa9ba82],
      [15, 2.8, 12, 0xc6a47f],
      [0, 2.8, 0, 0x9bae7e],
      [0, 2.8, 15, 0xa9b98e],
    ]
    for (const [x, y, z, color] of ceilingLights) {
      const light = new THREE.PointLight(color, 8, 16, 1.8)
      light.position.set(x, y, z)
      this.scene.add(light)
      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.05, 0.22),
        new THREE.MeshBasicMaterial({ color }),
      )
      fixture.position.set(x, 3.24, z)
      this.scene.add(fixture)
    }
  }

  addWeapon() {
    const weapon = new THREE.Group()
    weapon.position.set(0.33, -0.29, -0.58)
    weapon.rotation.set(-0.08, -0.08, -0.04)
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.38),
      new THREE.MeshStandardMaterial({
        color: 0x2d342c,
        roughness: 0.45,
        metalness: 0.7,
      }),
    )
    weapon.add(body)
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10),
      new THREE.MeshStandardMaterial({
        color: 0x596558,
        roughness: 0.3,
        metalness: 0.85,
      }),
    )
    barrel.rotation.x = Math.PI / 2
    barrel.position.set(0, 0.015, -0.29)
    weapon.add(barrel)
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb36b }),
    )
    tip.position.set(0, 0.015, -0.42)
    weapon.add(tip)
    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.22, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x151a16, roughness: 0.86 }),
    )
    grip.position.set(0, -0.17, 0.02)
    grip.rotation.x = -0.16
    weapon.add(grip)
    this.camera.add(weapon)
    this.weapon = weapon
  }

  addFloor() {
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x111611,
      roughness: 0.94,
      metalness: 0.06,
    })
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH),
      floorMaterial,
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    this.scene.add(floor)

    const grid = new THREE.GridHelper(WORLD_WIDTH, 48, 0x394634, 0x222a20)
    grid.position.y = 0.012
    grid.material.opacity = 0.38
    grid.material.transparent = true
    this.scene.add(grid)

    const roomFloors = [
      { x: -15.5, z: -12.5, sx: 14, sz: 12, color: 0x151c14 },
      { x: 15.5, z: -12.5, sx: 14, sz: 12, color: 0x171812 },
      { x: -15.5, z: 11.2, sx: 14, sz: 13, color: 0x111a13 },
      { x: 15.5, z: 11.2, sx: 14, sz: 13, color: 0x1a1411 },
    ]
    roomFloors.forEach((room) => {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(room.sx, room.sz),
        new THREE.MeshStandardMaterial({
          color: room.color,
          roughness: 0.9,
          transparent: true,
          opacity: 0.62,
        }),
      )
      plane.rotation.x = -Math.PI / 2
      plane.position.set(room.x, 0.025, room.z)
      this.scene.add(plane)
    })
  }

  addWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a5645,
      emissive: 0x10150f,
      emissiveIntensity: 0.45,
      roughness: 0.88,
      metalness: 0.08,
    })
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x596c50,
      transparent: true,
      opacity: 0.26,
    })

    for (const wall of wallDefs) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(wall.sx, 3.35, wall.sz),
        wallMaterial,
      )
      mesh.position.set(wall.x, 1.675, wall.z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      this.scene.add(mesh)
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        edgeMaterial,
      )
      edges.position.copy(mesh.position)
      this.scene.add(edges)
      this.wallRects.push({
        x: wall.x - wall.sx / 2,
        z: wall.z - wall.sz / 2,
        width: wall.sx,
        depth: wall.sz,
      })
    }
  }

  addFurniture() {
    const metal = new THREE.MeshStandardMaterial({
      color: 0x252a23,
      roughness: 0.64,
      metalness: 0.38,
    })
    const fabric = new THREE.MeshStandardMaterial({
      color: 0x20271e,
      roughness: 0.96,
    })
    const furniture = [
      [-15, -13.5, 3.2, 0.9, 1.2, metal],
      [-11, -11.8, 2.2, 0.7, 1.4, fabric],
      [14, -14.5, 3.5, 0.9, 1.1, metal],
      [17.5, -11, 2.2, 1.1, 1.8, fabric],
      [-14.5, 12.5, 2.8, 1.1, 1.5, metal],
      [14.5, 12.8, 3.2, 1.2, 1.2, metal],
      [-2, 8, 1.5, 0.8, 3.2, fabric],
      [5, 12, 2.8, 0.75, 1.2, metal],
    ]
    furniture.forEach(([x, z, sx, sy, sz, material]) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material)
      mesh.position.set(x, sy / 2, z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      this.scene.add(mesh)
      if (sx > 2 || sz > 2) {
        this.wallRects.push({
          x: x - sx / 2,
          z: z - sz / 2,
          width: sx,
          depth: sz,
        })
      }
    })

    const pipeMaterial = new THREE.MeshStandardMaterial({
      color: 0x354033,
      roughness: 0.52,
      metalness: 0.58,
    })
    for (const x of [-20, 20]) {
      for (let y = 0.45; y < 2.6; y += 0.42) {
        const pipe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 34, 8),
          pipeMaterial,
        )
        pipe.rotation.z = Math.PI / 2
        pipe.position.set(x, y, -18.8)
        this.scene.add(pipe)
      }
    }
  }

  addCores() {
    this.cores = corePositions.map((position, index) => {
      const loot = lootTypes[position.type]
      const group = new THREE.Group()
      group.position.set(position.x, 0.5, position.z)

      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({
          color: loot.color,
          emissive: loot.color,
          emissiveIntensity: 1.8,
          roughness: 0.25,
          metalness: 0.55,
        }),
      )
      core.castShadow = true
      group.add(core)

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.018, 8, 32),
        new THREE.MeshBasicMaterial({
          color: loot.color,
          transparent: true,
          opacity: 0.45,
        }),
      )
      ring.rotation.x = Math.PI / 2
      group.add(ring)

      const light = new THREE.PointLight(loot.color, 1.4, 4.5, 2)
      group.add(light)

      const label = createTextSprite(
        `${loot.label} · ${loot.value}`,
        `#${loot.color.toString(16).padStart(6, '0')}`,
        0.55,
      )
      label.position.y = 0.9
      group.add(label)

      this.scene.add(group)
      return {
        ...position,
        ...loot,
        group,
        core,
        ring,
        light,
        collected: false,
        index,
      }
    })
  }

  addExits() {
    this.exits = [
      { x: -23.2, z: 0, label: 'EXIT A' },
      { x: 23.2, z: 0, label: 'EXIT B' },
    ].map((exit) => {
      const group = new THREE.Group()
      group.position.set(exit.x, 1.35, exit.z)
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.045, 10, 64),
        new THREE.MeshBasicMaterial({
          color: 0xd9ff65,
          transparent: true,
          opacity: 0.85,
        }),
      )
      ring.rotation.y = Math.PI / 2
      group.add(ring)
      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(1.12, 48),
        new THREE.MeshBasicMaterial({
          color: 0xa8c94e,
          transparent: true,
          opacity: 0.07,
          side: THREE.DoubleSide,
        }),
      )
      inner.rotation.y = Math.PI / 2
      group.add(inner)
      const light = new THREE.PointLight(0xd9ff65, 2.2, 7, 2)
      group.add(light)
      const marker = createTextSprite(exit.label, '#d9ff65', 0.65)
      marker.position.set(0, 1.3, 0)
      group.add(marker)
      this.scene.add(group)
      return { ...exit, group, ring }
    })
  }

  addHideSpots() {
    const cabinetMaterial = new THREE.MeshStandardMaterial({
      color: 0x252d24,
      roughness: 0.64,
      metalness: 0.46,
    })
    const trimMaterial = new THREE.MeshBasicMaterial({ color: 0x7f9363 })

    this.hideSpots = hidePositions.map((position, index) => {
      const group = new THREE.Group()
      group.position.set(position.x, 0, position.z)

      const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 2.05, 0.52),
        cabinetMaterial,
      )
      cabinet.position.y = 1.025
      cabinet.castShadow = true
      group.add(cabinet)

      const divider = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 1.78, 0.015),
        trimMaterial,
      )
      divider.position.set(0, 1.03, 0.27)
      group.add(divider)

      for (const x of [-0.15, 0.15]) {
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8),
          trimMaterial,
        )
        handle.position.set(x, 1.03, 0.3)
        group.add(handle)
      }

      const label = createTextSprite(`HIDE 0${index + 1}`, '#9bae87', 0.52)
      label.position.y = 2.35
      group.add(label)
      this.scene.add(group)
      return { ...position, group }
    })
  }

  createGuard(index, route) {
    const group = new THREE.Group()
    group.position.copy(route[0])

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.34, 0.86, 4, 10),
      new THREE.MeshStandardMaterial({
        color: index === 2 ? 0x4a251d : 0x32251e,
        roughness: 0.82,
        metalness: 0.12,
      }),
    )
    body.position.y = 1.03
    body.castShadow = true
    group.add(body)

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 16, 10),
      new THREE.MeshStandardMaterial({ color: 0x9b806d, roughness: 0.9 }),
    )
    head.position.y = 1.82
    group.add(head)

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xff8a65 }),
    )
    lamp.position.set(0, 1.7, -0.22)
    group.add(lamp)

    const spotlight = new THREE.SpotLight(0xff8a65, 2.4, 10, Math.PI / 7, 0.45, 1.3)
    spotlight.position.set(0, 1.62, -0.22)
    const target = new THREE.Object3D()
    target.position.set(0, 0.1, -5)
    group.add(target)
    spotlight.target = target
    group.add(spotlight)

    const stateLabels = {
      patrol: createTextSprite('PATROL', '#727c6d', 0.7),
      investigate: createTextSprite('INVESTIGATE', '#ffb36b', 0.7),
      search: createTextSprite('SEARCH', '#ffb36b', 0.7),
      chase: createTextSprite('CHASE', '#ff624e', 0.7),
      stunned: createTextSprite('STUNNED', '#9eccff', 0.7),
    }
    Object.values(stateLabels).forEach((label) => {
      label.position.y = 2.45
      label.visible = false
      group.add(label)
    })
    stateLabels.patrol.visible = true

    this.scene.add(group)
    return {
      group,
      index,
      route,
      patrolIndex: 1,
      state: 'patrol',
      suspicion: 0,
      facing: 0,
      lastSeen: null,
      unseenTime: 0,
      searchTime: 0,
      stunTime: 0,
      stateLabels,
    }
  }

  addGuards() {
    this.guards = guardRoutes.map((route, index) => this.createGuard(index, route))
  }

  addLabels() {
    const labels = [
      ['ARCHIVE', -15, 2.7, -18.6, 1.15],
      ['RESEARCH LAB', 15, 2.7, -18.6, 1.05],
      ['COLD STORAGE', -15, 2.65, 18.6, 1.0],
      ['SECURITY', 15, 2.65, 18.6, 1.0],
      ['CENTRAL HALL', 0, 2.9, -0.5, 0.9],
    ]
    labels.forEach(([text, x, y, z, scale]) => {
      const sprite = createTextSprite(text, '#798374', scale)
      sprite.position.set(x, y, z)
      this.scene.add(sprite)
    })
  }

  bindInput() {
    this.onKeyDown = (event) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyC', 'KeyF', 'ShiftLeft'].includes(event.code)) {
        event.preventDefault()
      }
      this.keys[event.code] = true
      if (event.code === 'KeyE') this.interact()
      if (event.code === 'KeyF') this.toggleFlashlight()
      if (event.code === 'KeyP') this.togglePause()
    }
    this.onKeyUp = (event) => {
      this.keys[event.code] = false
    }
    this.onMouseDown = (event) => {
      if (event.button === 0 && this.controls.isLocked) this.shootStun()
    }
    this.onResize = () => this.resize()

    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('mousedown', this.onMouseDown)
    window.addEventListener('resize', this.onResize)
    this.renderer.domElement.addEventListener('click', () => {
      if (!this.paused && !this.finished) this.controls.lock()
    })
  }

  shootStun() {
    if (this.paused || this.finished || this.hidden) return
    if (this.stunCooldown > 0) return
    if (this.stunAmmo <= 0) {
      this.addLog('电击器已经没有电量。')
      this.emitState(true)
      return
    }

    this.stunAmmo -= 1
    this.stunCooldown = 0.8
    this.weaponKick = 0.12
    this.hearNoise(this.camera.position.x, this.camera.position.z, 9)

    const direction = new THREE.Vector3()
    this.camera.getWorldDirection(direction)
    let target = null
    let bestAlignment = 0.965

    for (const guard of this.guards) {
      if (guard.stunTime > 0) continue
      const targetPosition = guard.group.position.clone().add(new THREE.Vector3(0, 1.1, 0))
      const toGuard = targetPosition.sub(this.camera.position)
      const distance = toGuard.length()
      if (distance > 8) continue
      const alignment = toGuard.normalize().dot(direction)
      if (alignment <= bestAlignment) continue
      if (
        this.wallRects.some((rect) =>
          segmentIntersectsRect(
            this.camera.position.x,
            this.camera.position.z,
            guard.group.position.x,
            guard.group.position.z,
            rect,
          ),
        )
      ) {
        continue
      }
      target = guard
      bestAlignment = alignment
    }

    if (target) {
      target.stunTime = 8
      target.state = 'stunned'
      target.suspicion = 0
      target.group.rotation.z = 1.15
      this.playStunShot(true)
      this.addLog('电击命中，守卫暂时失去行动能力。枪声暴露了你的位置。')
    } else {
      this.playStunShot(false)
      this.addLog('电击落空。枪声惊动了附近守卫。')
    }
    this.stunFlashUntil = performance.now() + 140
    this.emitState(true)
  }

  initAudio() {
    if (this.audioContext) return
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    try {
      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = 41
      gain.gain.value = 0.012
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      this.audioContext = context
      this.ambientAudio = { oscillator, gain }
    } catch {
      this.audioContext = null
    }
  }

  playTone(frequency, duration = 0.12, volume = 0.03, type = 'sine', delay = 0) {
    if (!this.audioContext) return
    const start = this.audioContext.currentTime + delay
    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }

  playNoise(duration = 0.18, volume = 0.025) {
    if (!this.audioContext) return
    const frameCount = Math.floor(this.audioContext.sampleRate * duration)
    const buffer = this.audioContext.createBuffer(
      1,
      frameCount,
      this.audioContext.sampleRate,
    )
    const data = buffer.getChannelData(0)
    for (let index = 0; index < frameCount; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / frameCount)
    }
    const source = this.audioContext.createBufferSource()
    const gain = this.audioContext.createGain()
    source.buffer = buffer
    gain.gain.value = volume
    source.connect(gain)
    gain.connect(this.audioContext.destination)
    source.start()
  }

  playFootstep(sprinting) {
    this.playTone(sprinting ? 82 : 64, 0.07, sprinting ? 0.045 : 0.022, 'triangle')
  }

  playPickup() {
    this.playTone(520, 0.16, 0.045)
    this.playTone(780, 0.22, 0.032, 'sine', 0.08)
  }

  playRadioAlert() {
    this.playNoise(0.34, 0.035)
    this.playTone(690, 0.11, 0.035, 'square', 0.06)
    this.playTone(690, 0.11, 0.035, 'square', 0.24)
  }

  playStunShot(hit) {
    this.playNoise(0.11, 0.055)
    this.playTone(hit ? 1240 : 230, 0.2, 0.045, hit ? 'sawtooth' : 'triangle')
    if (hit) this.playTone(420, 0.32, 0.025, 'square', 0.08)
  }

  resize() {
    if (!this.container) return
    const width = this.container.clientWidth
    const height = this.container.clientHeight
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  requestLock() {
    this.controls.lock()
  }

  toggleFlashlight() {
    if (this.paused || this.finished) return
    this.flashlight.visible = !this.flashlight.visible
    this.playTone(this.flashlight.visible ? 640 : 390, 0.06, 0.018, 'square')
    this.addLog(this.flashlight.visible ? '手电已打开。光束会暴露你的方向。' : '手电已关闭。')
    this.emitState(true)
  }

  togglePause() {
    if (this.finished) return
    if (this.paused) this.resume()
    else this.pause()
  }

  pause() {
    if (this.paused) return
    this.paused = true
    this.controls.unlock()
    this.callbacks.onPauseChange?.(true)
    this.emitState(true)
  }

  resume() {
    if (this.finished) return
    this.paused = false
    this.callbacks.onPauseChange?.(false)
    this.lastTime = performance.now()
    this.controls.lock()
    this.emitState(true)
  }

  animate(now = performance.now()) {
    this.animationFrame = requestAnimationFrame(this.animate)
    const delta = Math.min((now - this.lastTime) / 1000, 0.05)
    this.lastTime = now
    if (!this.paused && !this.finished) this.update(delta, now)
    this.renderer.render(this.scene, this.camera)
  }

  update(delta, now) {
    this.timeLeft -= delta
    if (this.timeLeft <= 0) {
      this.finish('failure', '撤离窗口关闭，封锁区进入全面断电。')
      return
    }

    this.updatePlayer(delta, now)
    this.updateLightDirection()
    this.updateCarriedSignals(delta)
    this.updateGuards(delta)
    this.updateEnvironment(delta)
    this.updateInteraction()

    if (now - this.lastStateUpdate > 100) {
      this.lastStateUpdate = now
      this.emitState()
    }
  }

  updatePlayer(delta, now) {
    if (this.hidden) {
      this.noise = THREE.MathUtils.lerp(this.noise, 0, Math.min(1, delta * 8))
      this.camera.position.y = THREE.MathUtils.lerp(
        this.camera.position.y,
        1.02,
        Math.min(1, delta * 10),
      )
      return
    }

    const moveForward = Number(this.keys.KeyW || 0) - Number(this.keys.KeyS || 0)
    const moveRight = Number(this.keys.KeyD || 0) - Number(this.keys.KeyA || 0)
    const crouching = Boolean(this.keys.KeyC)
    this.crouching = crouching

    const cameraForward = new THREE.Vector3()
    this.camera.getWorldDirection(cameraForward)
    cameraForward.y = 0
    cameraForward.normalize()
    const cameraRight = new THREE.Vector3()
      .crossVectors(cameraForward, up)
      .normalize()
    const movement = new THREE.Vector3()
      .addScaledVector(cameraForward, moveForward)
      .addScaledVector(cameraRight, moveRight)
    if (movement.lengthSq() > 0) {
      movement.normalize()
      const sprinting = Boolean(this.keys.ShiftLeft) && !crouching
      const baseSpeed = crouching ? 1.55 : sprinting ? 5.25 : 3.2
      const weightFactor = this.loadout === 'carrier' ? 0.045 : 0.085
      const speed = baseSpeed * Math.max(0.62, 1 - this.weight * weightFactor)
      const candidateX = this.camera.position.x + movement.x * speed * delta
      const candidateZ = this.camera.position.z + movement.z * speed * delta

      if (!this.collides(candidateX, this.camera.position.z)) {
        this.camera.position.x = candidateX
      }
      if (!this.collides(this.camera.position.x, candidateZ)) {
        this.camera.position.z = candidateZ
      }

      const loadoutNoise = this.loadout === 'silent' ? 0.62 : 1
      const targetNoise = (crouching ? 12 : sprinting ? 92 : 39) * loadoutNoise
      this.noise = THREE.MathUtils.lerp(this.noise, targetNoise, Math.min(1, delta * 7))
      if (now - this.lastFootstep > (sprinting ? 300 : 510)) {
        this.lastFootstep = now
        this.playFootstep(sprinting)
        this.hearNoise(
          this.camera.position.x,
          this.camera.position.z,
          (crouching ? 2.3 : sprinting ? 8 : 4.5) * loadoutNoise,
        )
      }
    } else {
      this.noise = THREE.MathUtils.lerp(this.noise, 0, Math.min(1, delta * 8))
    }

    const targetHeight = crouching ? 1.06 : 1.64
    this.playerHeight = THREE.MathUtils.lerp(
      this.playerHeight,
      targetHeight,
      Math.min(1, delta * 9),
    )
    const bob = movement.lengthSq() > 0 ? Math.sin(now * 0.009) * 0.018 : 0
    this.camera.position.y = this.playerHeight + bob
  }

  updateLightDirection() {
    const direction = new THREE.Vector3()
    this.camera.getWorldDirection(direction)
    this.flashlight.position.copy(this.camera.position)
    this.flashlightTarget.position.copy(this.camera.position).addScaledVector(direction, 12)
  }

  updateCarriedSignals(delta) {
    if (!this.carriedSignals.length) return
    this.signalTimer += delta
    const shortestInterval = Math.min(...this.carriedSignals.map((item) => item.signal))
    if (this.signalTimer < shortestInterval) return

    this.signalTimer = 0
    this.hearNoise(this.camera.position.x, this.camera.position.z, 7.2)
    this.playTone(940, 0.09, 0.022, 'square')
    this.addLog('加密物资发出了短促信号。附近守卫开始靠近。')
  }

  collides(x, z) {
    const radius = 0.35
    return this.wallRects.some((rect) =>
      x + radius > rect.x &&
      x - radius < rect.x + rect.width &&
      z + radius > rect.z &&
      z - radius < rect.z + rect.depth,
    )
  }

  hearNoise(x, z, radius) {
    for (const guard of this.guards) {
      if (guard.state === 'chase' || guard.stunTime > 0) continue
      const distance = Math.hypot(guard.group.position.x - x, guard.group.position.z - z)
      if (distance <= radius) {
        guard.state = 'investigate'
        guard.investigateTarget = new THREE.Vector3(
          x + (Math.random() - 0.5) * 1.3,
          0,
          z + (Math.random() - 0.5) * 1.3,
        )
        guard.suspicion = Math.max(guard.suspicion, 0.24)
      }
    }
  }

  canSeePlayer(guard) {
    if (this.hidden) return false
    const dx = this.camera.position.x - guard.group.position.x
    const dz = this.camera.position.z - guard.group.position.z
    const distance = Math.hypot(dx, dz)
    const range = (this.crouching ? 8.5 : 12) + (this.flashlight.visible ? 4.2 : 0)
    if (distance > range) return false
    const targetAngle = Math.atan2(dx, dz)
    if (Math.abs(Math.atan2(Math.sin(targetAngle - guard.facing), Math.cos(targetAngle - guard.facing))) > 0.9) {
      return false
    }
    return !this.wallRects.some((rect) =>
      segmentIntersectsRect(
        guard.group.position.x,
        guard.group.position.z,
        this.camera.position.x,
        this.camera.position.z,
        rect,
      ),
    )
  }

  updateGuards(delta) {
    for (const guard of this.guards) {
      if (guard.stunTime > 0) {
        guard.stunTime -= delta
        guard.state = 'stunned'
        guard.group.rotation.z = 1.15
        for (const [state, label] of Object.entries(guard.stateLabels)) {
          label.visible = state === 'stunned'
        }
        if (guard.stunTime <= 0) {
          guard.group.rotation.z = 0
          guard.state = 'search'
          guard.searchTime = 1.3
        }
        continue
      }

      const visible = this.canSeePlayer(guard)
      if (visible) {
        guard.lastSeen = this.camera.position.clone()
        guard.unseenTime = 0
        guard.suspicion = Math.min(1, guard.suspicion + delta * (1.1 + guard.index * 0.1))
        if (guard.suspicion >= 0.52) guard.state = 'chase'
      } else {
        guard.unseenTime += delta
        guard.suspicion = Math.max(0, guard.suspicion - delta * 0.17)
      }

      let target = null
      let speed = 2.05

      if (guard.state === 'chase') {
        target = guard.lastSeen || this.camera.position
        speed = 3.45
        if (guard.unseenTime > 1.7) {
          guard.state = 'investigate'
          guard.investigateTarget = guard.lastSeen
        }
        if (
          Math.hypot(
            guard.group.position.x - this.camera.position.x,
            guard.group.position.z - this.camera.position.z,
          ) < 0.95
        ) {
          this.finish('failure', '守卫在走廊尽头发现了你。')
          return
        }
      } else if (guard.state === 'investigate') {
        target = guard.investigateTarget
        speed = 2.45
        if (!target) {
          guard.state = 'search'
          guard.searchTime = 1.8
        } else if (
          Math.hypot(
            guard.group.position.x - target.x,
            guard.group.position.z - target.z,
          ) < 0.7
        ) {
          guard.state = 'search'
          guard.searchTime = 2.1
        }
      } else if (guard.state === 'search') {
        guard.searchTime -= delta
        if (visible) guard.state = 'chase'
        else if (guard.searchTime <= 0) {
          guard.state = 'patrol'
          guard.investigateTarget = null
        }
      } else {
        target = guard.route[guard.patrolIndex]
        speed = 1.45
        if (guard.suspicion > 0.24 && guard.lastSeen) {
          guard.state = 'investigate'
          guard.investigateTarget = guard.lastSeen
          target = guard.investigateTarget
        } else if (
          Math.hypot(
            guard.group.position.x - target.x,
            guard.group.position.z - target.z,
          ) < 0.55
        ) {
          guard.patrolIndex = (guard.patrolIndex + 1) % guard.route.length
          target = guard.route[guard.patrolIndex]
        }
      }

      if (target && guard.state !== 'search') {
        const dx = target.x - guard.group.position.x
        const dz = target.z - guard.group.position.z
        const distance = Math.hypot(dx, dz)
        if (distance > 0.05) {
          guard.facing = Math.atan2(dx, dz)
          guard.group.position.x += (dx / distance) * speed * delta
          guard.group.position.z += (dz / distance) * speed * delta
          guard.group.rotation.y = guard.facing + Math.PI
        }
      }

      for (const [state, label] of Object.entries(guard.stateLabels)) {
        label.visible = state === guard.state
      }
    }

    this.alert = this.guards.some((guard) => guard.state === 'chase')
      ? 'DANGER'
      : this.guards.some((guard) => guard.state === 'investigate' || guard.state === 'search')
        ? 'SEARCHING'
        : 'QUIET'

    if (this.alert === 'DANGER' && this.previousAlert !== 'DANGER') {
      this.playRadioAlert()
      this.addLog('守卫使用了无线电，正在呼叫增援。')
    }
    this.previousAlert = this.alert

    const hasActiveChase = this.guards.some((guard) => guard.state === 'chase')
    if (hasActiveChase && !this.backupSpawned) {
      this.radioTimer += delta
      if (this.radioTimer >= 2.6) {
        const backup = this.createGuard(this.guards.length, backupRoute)
        backup.state = 'investigate'
        backup.suspicion = 0.5
        backup.investigateTarget = this.camera.position.clone()
        this.guards.push(backup)
        this.backupSpawned = true
        this.addLog('增援从中央通道进入。')
      }
    }
  }

  updateEnvironment(delta) {
    this.stunCooldown = Math.max(0, this.stunCooldown - delta)
    this.weaponKick = THREE.MathUtils.lerp(
      this.weaponKick,
      0,
      Math.min(1, delta * 15),
    )
    if (this.weapon) {
      this.weapon.position.z = -0.58 + this.weaponKick
      this.weapon.rotation.x = -0.08 + this.weaponKick * 0.8
    }
    for (const core of this.cores) {
      if (core.collected) continue
      core.core.rotation.y += delta * 1.5
      core.ring.rotation.z += delta * 0.8
      const distance = Math.hypot(
        core.x - this.camera.position.x,
        core.z - this.camera.position.z,
      )
      core.light.intensity = distance < 3 ? 2.2 : 1.2
    }
    for (const exit of this.exits) {
      exit.ring.rotation.z += delta * 0.32
    }
  }

  updateInteraction() {
    if (this.hidden) {
      this.nearest = {
        type: 'unhide',
        text: '离开藏身处',
      }
      this.interaction = this.nearest.text
      return
    }

    let nearest = null
    let nearestDistance = Infinity
    for (const core of this.cores) {
      if (core.collected) continue
      const distance = Math.hypot(
        core.x - this.camera.position.x,
        core.z - this.camera.position.z,
      )
      if (distance < 1.8 && distance < nearestDistance) {
        nearest = {
          type: 'core',
          core,
          text: `回收 ${core.label} · 价值 ${core.value}`,
        }
        nearestDistance = distance
      }
    }
    for (const exit of this.exits) {
      const distance = Math.hypot(
        exit.x - this.camera.position.x,
        exit.z - this.camera.position.z,
      )
      if (distance < 2.4 && distance < nearestDistance) {
        nearest = {
          type: 'exit',
          exit,
          text: this.loot >= REQUIRED_CORES ? `从 ${exit.label} 撤离` : `还需 ${REQUIRED_CORES - this.loot} 枚核心`,
        }
        nearestDistance = distance
      }
    }
    for (const spot of this.hideSpots) {
      const distance = Math.hypot(
        spot.x - this.camera.position.x,
        spot.z - this.camera.position.z,
      )
      if (distance < 1.9 && distance < nearestDistance) {
        nearest = {
          type: 'hide',
          spot,
          text: `躲入${spot.label}`,
        }
        nearestDistance = distance
      }
    }
    this.nearest = nearest
    this.interaction = nearest?.text || ''
  }

  interact() {
    if (this.paused || this.finished || !this.nearest) return
    if (this.nearest.type === 'unhide') {
      this.hidden = false
      this.hideSpot = null
      this.camera.position.y = 1.64
      this.addLog('你离开了藏身处。')
    } else if (this.nearest.type === 'hide') {
      this.hidden = true
      this.hideSpot = this.nearest.spot
      this.camera.position.x = this.nearest.spot.x
      this.camera.position.z = this.nearest.spot.z
      this.camera.position.y = 1.02
      this.flashlight.visible = false
      this.addLog(`你躲进了${this.nearest.spot.label}。手电已关闭。`)
    } else if (this.nearest.type === 'core') {
      this.nearest.core.collected = true
      this.nearest.core.group.visible = false
      this.loot += 1
      this.lootValue += this.nearest.core.value
      this.weight += this.nearest.core.weight
      if (this.nearest.core.signal) this.carriedSignals.push(this.nearest.core)
      this.hearNoise(this.nearest.core.x, this.nearest.core.z, 6.5)
      this.playPickup()
      this.addLog(
        `回收${this.nearest.core.label}，价值 ${this.nearest.core.value}。附近的守卫听见了。`,
      )
    } else if (this.nearest.type === 'exit') {
      if (this.loot >= REQUIRED_CORES) {
        this.finish(
          'success',
          `你从 ${this.nearest.exit.label} 离开封锁区，带回了 ${this.loot} 枚数据核心。`,
        )
      } else {
        this.addLog(`至少需要 ${REQUIRED_CORES} 枚核心才能撤离。`)
      }
    }
    this.emitState(true)
  }

  addLog(message) {
    this.logs = [...this.logs, message].slice(-5)
  }

  emitState(force = false) {
    const state = {
      timeLeft: Math.max(0, this.timeLeft),
      loot: this.loot,
      lootValue: this.lootValue,
      requiredCores: REQUIRED_CORES,
      weight: this.weight,
      loadout: this.loadout,
      noise: Math.round(this.noise),
      interaction: this.interaction,
      alert: this.alert,
      flashlight: this.flashlight.visible,
      hidden: this.hidden,
      stunAmmo: this.stunAmmo,
      stunFlash: performance.now() < this.stunFlashUntil,
      logs: [...this.logs],
      paused: this.paused,
    }
    this.callbacks.onState?.(state)
  }

  finish(type, reason) {
    if (this.finished) return
    this.finished = true
    this.controls.unlock()
    const score = Math.max(
      0,
      this.lootValue + Math.round(this.timeLeft * 8) - (type === 'failure' ? 300 : 0),
    )
    this.callbacks.onEnd?.({
      type,
      reason,
      loot: this.loot,
      lootValue: this.lootValue,
      score,
      timeLeft: this.timeLeft,
    })
  }

  destroy() {
    cancelAnimationFrame(this.animationFrame)
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('mousedown', this.onMouseDown)
    window.removeEventListener('resize', this.onResize)
    this.controls.unlock()
    this.audioContext?.close?.()
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.scene.traverse((object) => {
      object.geometry?.dispose?.()
      if (Array.isArray(object.material)) {
        object.material.forEach((material) => material.dispose?.())
      } else {
        object.material?.dispose?.()
      }
    })
  }
}
