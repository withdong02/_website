import { useMemo } from "react";
import { Color, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector2 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { useTextureMaterial } from "./materials/use-texture-material.jsx";
import SpringEcho from "./seasons/spring/echo.jsx";

const cream = "#f9e7bb";
const ink = "#344858";
const red = "#ca6047";
const blue = "#547a91";
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const disc = (x, y, radius) => Array.from({ length: 16 }, (_, i) => [
  x + radius * Math.cos(i * Math.PI / 8), y + radius * Math.sin(i * Math.PI / 8),
]);

// One mesh per still life. Each cutout is a thin sheet with a darker cut edge.
function cutPaper(layers) {
  const pieces = layers.map(([tint, z, outline]) => {
    const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
    const piece = new ExtrudeGeometry(shape, { depth: .012, bevelEnabled: false });
    const { position, normal, uv } = piece.attributes;
    const color = new Color(tint);
    const edge = color.clone().multiplyScalar(.65);
    const colors = [];
    for (let i = 0; i < position.count; i++) {
      const shade = Math.abs(normal.getZ(i)) > .9 ? color : edge;
      colors.push(shade.r, shade.g, shade.b);
      uv.setXY(i, .5 + position.getX(i) * .37, .06 + position.getY(i) * .56);
    }
    piece.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return piece.translate(0, 0, z);
  });
  return mergeGeometries(pieces);
}

const pennant = [
  ["#b38752", 0, rect(-.73, 0, .065, 1.43)],
  [cream, .02, disc(-.7, 1.45, .074)],
  [blue, .02, [[-.69, .68], [.59, .72], [.43, 1], [.66, 1.29], [-.69, 1.37]]],
  [cream, .04, [[-.57, .83], [-.57, 1.2], [-.5, 1.2], [-.5, 1.05], [-.39, 1.05],
    [-.39, 1.2], [-.32, 1.2], [-.32, .83], [-.39, .83], [-.39, .98], [-.5, .98], [-.5, .83]]],
  [cream, .04, [[-.24, .83], [-.24, 1.2], [-.08, 1.2], [.02, 1.11], [.02, .92], [-.08, .83]]],
  [blue, .06, [[-.17, .9], [-.17, 1.13], [-.1, 1.13], [-.05, 1.08], [-.05, .95], [-.1, .9]]],
  [cream, .04, [[.1, 1.2], [.17, 1.2], [.17, .93], [.21, .9], [.26, .9], [.3, .93],
    [.3, 1.2], [.37, 1.2], [.37, .9], [.3, .83], [.17, .83], [.1, .9]]],
];

const laptop = [
  ["#b2c5c2", 0, [[-.64, .08], [-.64, .86], [-.58, .92], [.58, .92], [.64, .86], [.64, .08]]],
  [ink, .02, rect(-.57, .15, 1.14, .7)],
  [cream, .04, [[-.4, .51], [-.2, .68], [-.15, .62], [-.29, .51], [-.15, .4], [-.2, .34]]],
  [cream, .04, [[.4, .51], [.2, .68], [.15, .62], [.29, .51], [.15, .4], [.2, .34]]],
  ["#edb264", .04, [[-.11, .3], [.04, .72], [.11, .72], [-.04, .3]]],
  ["#dbe1d9", .06, [[-.77, .12], [.77, .12], [.68, 0], [-.68, 0]]],
  [blue, .08, rect(-.14, .065, .28, .055)],
];

const surf = [
  ["#92c7ce", .07, [[-.8, .08], [-.58, .2], [-.34, .1], [-.05, .18], [.2, .1], [.49, .2], [.76, .08], [.53, 0], [-.62, 0]]],
  ["#427e9c", .09, [[-.86, .13], [-.58, .06], [-.32, .12], [.03, .04], [.4, .13], [.8, .07], [.54, 0], [-.68, 0]]],
];

const camera = [
  [ink, 0, rect(.09, 0, .86, .54)],
  [cream, .02, [[.09, .4], [.09, .55], [.32, .55], [.39, .67], [.66, .67], [.73, .55], [.95, .55], [.95, .4]]],
  [red, .04, disc(.83, .47, .044)],
  [cream, .04, disc(.52, .279, .235)],
  [blue, .06, disc(.52, .279, .186)],
  [ink, .08, disc(.52, .279, .13)],
  ["#bbd7d6", .1, disc(.47, .33, .045)],
  ["#d8862c", .075, [[-.99, .04], [-.91, .24], [-.73, .19], [-.63, .015]]],
];

const winterMail = [
  ["#f9fbff", .06, [[-.36, .8], [-.3, .9], [-.13, .98], [.12, 1], [.24, .96], [.28, .88],
    [.21, .84], [.12, .88], [-.03, .84], [-.18, .87], [-.28, .78]]],
  ["#c28a64", .08, [[.27, .06], [.37, .49], [1.02, .34], [.94, 0]]],
  [cream, .1, rect(.26, 0, .67, .39)],
  ["#e1b585", .12, [[.26, .39], [.6, .12], [.93, .39]]],
  ["#fff2d1", .14, [[.26, .39], [.6, .17], [.93, .39]]],
  [red, .16, disc(.6, .18, .075)],
];

// The source Echo faces the spring camera. Turn its baked normal towards local +Z.
const echoYaw = Math.atan2(.4654, -.8851);

function Keepsake({ name, position, yaw, layers, echoScale, echoTint, echoX = 0 }) {
  const geometry = useMemo(() => cutPaper(layers), [layers]);
  const paper = useTextureMaterial("/textures/summer-blog-paper.webp");
  return <group name={name} position={position} rotation-y={yaw}>
    <mesh geometry={geometry}>
      <meshBasicMaterial map={paper.map} vertexColors side={DoubleSide} />
    </mesh>
    {echoScale && <group position={[echoX, .009 * echoScale, 0]} rotation-y={echoYaw} scale={echoScale}>
      <SpringEcho tint={echoTint} name={name + "-echo"} />
    </group>}
  </group>;
}

export default function Souvenirs() {
  return <>
    <Keepsake name="spring-hdu" position={[12.504, .311, 3.123]} yaw={-1.78} layers={pennant} />
    <Keepsake name="summer-laptop" position={[-2.255, .311, 13.043]} yaw={2.967} layers={laptop} />
    <Keepsake name="summer-surf" position={[-7.498, -1.153, 5.121]} yaw={2.129} layers={surf} echoTint="#52969a" echoScale={.81} />
    <Keepsake name="autumn-camera" position={[-1.577, .904, -12.098]} yaw={.121} layers={camera} echoTint="#bd7844" echoScale={.74} echoX={-.48} />
    <Keepsake name="winter-mail" position={[5.62, -1.152, -5.66]} yaw={-.73} layers={winterMail} echoTint="#a28b9d" echoScale={.76} />
  </>;
}
