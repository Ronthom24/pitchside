// Generates PWA icons from an inline SVG (shield + pitch line). Run: node scripts/make-icons.mjs
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#080d0b"/>
<g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 512})">
<path d="M96 70 H416 V270 C416 370 340 430 256 470 C172 430 96 370 96 270 Z" fill="#17653b" stroke="#3ddc84" stroke-width="18" stroke-linejoin="round"/>
<line x1="96" y1="250" x2="416" y2="250" stroke="#f4f7f5" stroke-opacity=".85" stroke-width="10"/>
<circle cx="256" cy="250" r="52" fill="none" stroke="#f4f7f5" stroke-opacity=".85" stroke-width="10"/>
<circle cx="256" cy="250" r="9" fill="#f4f7f5"/>
</g></svg>`
mkdirSync('public/icons', { recursive: true })
for (const [name, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['maskable-512', 512, 70]]) {
  await sharp(Buffer.from(svg(pad))).resize(size, size).png().toFile(`public/icons/${name}.png`)
}
await sharp(Buffer.from(svg(0))).resize(180, 180).png().toFile('public/apple-touch-icon.png')
await sharp(Buffer.from(svg(0))).resize(48, 48).png().toFile('src/app/icon.png')
console.log('icons written')
