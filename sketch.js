import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import CannonDebugger from 'cannon-es-debugger';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// 描画先の要素
const container = document.getElementById('three-canvas');

//重力
const world = new CANNON.World({
    gravity: new CANNON.Vec3(0,-9.82,0),
});
const groundBody = new CANNON.Body({
    mass: 0,
    shape: new CANNON.Box(new CANNON.Vec3(10, 0.01, 10)),
    position: new CANNON.Vec3(0,-5,0),
    material: new CANNON.Material({ restitution: 0.5 }),
});
groundBody.quaternion.setFromEuler(0, 0, -Math.PI / 1);
world.addBody(groundBody);

//摩擦
const contactMaterial = new CANNON.ContactMaterial(
    CANNON.Material,
    THREE.MeshLambertMaterial,
    {
        friction: 0.5,
        contactEquationStiffness: 1000,
    }
);
world.addContactMaterial(contactMaterial)

//シーンとカメラ
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

//レンダラー（背景透過・アンチエイリアスあり）
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

//環境
new RGBELoader().load(
    './field',
    (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.environment = texture;
    },
);

//光（平行光源と環境光）
const dirLight = new THREE.DirectionalLight(0xffffff, 3);
dirLight.position.set(1, 1, 1);
scene.add(dirLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

//物体（ジオメトリ＋マテリアル＝メッシュ）
const cannonDebugger = new CannonDebugger(scene, world)
const geometry1 = new THREE.BoxGeometry(2, 2, 2, 1);
const geometry2 = new THREE.BoxGeometry(1.2, 1.2, 1.2, 1);
const material1 = new THREE.MeshLambertMaterial({ color: 0x55ffff });
const material2 = new THREE.MeshLambertMaterial({ color: 0xff9f43 });
const r1 = new THREE.Mesh(geometry1, material1);
const r2 = new THREE.Mesh(geometry2, material2);

const body1 = new CANNON.Body({
    mass: 1,
    shape: new CANNON.Box(new CANNON.Vec3(1, 1, 1)),
});
body1.position.set(-1.8, 4, 0);

const body2 = new CANNON.Body({
    mass: 1,
    shape: new CANNON.Box(new CANNON.Vec3(0.6, 0.6, 0.6)),
});
body2.position.set(1.8, 6, 0);

world.addBody(body1);
world.addBody(body2);
scene.add(r1, r2);

//パーツ
const leg1Material = new CANNON.Material({
    name: 'leg',
    restitution: 1,
});
const createleg1Body = () => {
    const leg1Body = new CANNON.Body({
        mass: 1,
        material: leg1Material,
    })
    const leg1Quaternion = new CANNON.leg1Quaternion();
    leg1Quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), Math.PI / 2);
    leg1Body.addShape(
        new CANNON.Cylinder(1.25, 1.25, 1, 32),
        new CANNON.Vec3(),
        leg1Quaternion
    );
    returnleg1Body;
};

//合体
const addleg1Tor1 = (position) => r1.addleg1({
    body: createleg1Body(),
    position,
    axis: new CANNON.Vec3(0, 0, 1),
    direction: new CANNON.Vec3(0, -1, 0),
});
[
    new CANNON.Vec3(-5, 0, 3.6),
    new CANNON.Vec3(-5, 0, -3.6),
    new CANNON.Vec3(5, 0, 3.6),
    new CANNON.Vec3(5, 0, -3.6),
].forEach(addleg1Tor1);

//マウスやタッチで視点を回せるようにする
const controls = new OrbitControls(camera, renderer.domElement);

//画面サイズが変わったときの処理
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

//毎フレームの処理
renderer.setAnimationLoop(() => {
    world.step(1/60);

    r1.position.copy(body1.position);
    r1.quaternion.copy(body1.quaternion);
    r2.position.copy(body2.position);
    r2.quaternion.copy(body2.quaternion);

    cannonDebugger.update();
    controls.update();
    renderer.render(scene, camera);
});

r1.setForcce(value, r1Index);
r1.setValue(value, r1Index);

document.addEventListener('keydown',(event) => {
    switch (event.key){
        case 'ArrowUp':
            r1.setValue(Math.PI / 8, 0);
            r1.setValue(Math.PI / 8, 0);
            break;
    }
})