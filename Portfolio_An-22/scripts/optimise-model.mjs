// Usage: npm run model -- <path to antonov_an_22_antei.glb>
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, join, meshopt, prune, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
import { splitPropellers } from "./split-propellers.mjs";
import { extendGear } from "./extend-gear.mjs";
import { repaint } from "./repaint.mjs";

const source = process.argv[2];
if (!source) throw new Error("Usage: npm run model -- <source.glb>");
const output = fileURLToPath(new URL("../public/models/an-22.glb", import.meta.url));

// Cockpit instruments and panels: inside the hull, unreadable from outside.
const INSTRUMENTS = /_(ai|ai2|alt|asi|uiz|ut7a|vsi|panel)\.png|^Transparent$/;

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(source);
const root = doc.getRoot();

for (const node of root.listNodes()) {
  const prims = node.getMesh()?.listPrimitives() ?? [];
  if (prims.every((p) => INSTRUMENTS.test(p.getMaterial().getName())) && prims.length) node.getMesh().dispose();
}

const airframe = root.listNodes().find((node) => node.getName() === "Sketchfab_model");
await repaint(doc);
splitPropellers(doc, airframe);
extendGear(doc, airframe);

await doc.transform(
  dedup(),
  join({ keepNamed: false }),
  weld(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: "webp", quality: 90 }),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);
await io.write(output, doc);

const primitives = root.listMeshes().flatMap((m) => m.listPrimitives()).length;
console.log(`${output}: ${(statSync(output).size / 1024).toFixed(0)} KB, ${primitives} primitives`);
