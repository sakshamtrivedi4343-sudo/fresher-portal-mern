// Uploads study_material/<group>/<subject>/[folders]/file to Vercel Blob
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { put } from '@vercel/blob';
import { connect, Material } from '../server/models.js';
await connect();
for (const rel of fs.readdirSync('study_material', { recursive: true })) {
  const file = path.join('study_material', rel);
  const parts = rel.split(path.sep);
  if (!fs.statSync(file).isFile() || parts.length < 3 || parts.at(-1).startsWith('.')) continue;
  const [group, subject, ...rest] = parts;
  const name = rest.pop(), folder = rest.join('/');
  if (await Material.exists({ group, subject, folder, name })) continue;
  const { url } = await put(parts.join('/'), fs.readFileSync(file), { access: 'public', addRandomSuffix: true });
  await Material.create({ group, subject, folder, name, url });
  console.log(rel);
}
await mongoose.disconnect();
