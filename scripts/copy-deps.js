// Copies Xeno native DLLs into the bridge dist folder after publish
const fs = require('fs')
const path = require('path')

const deps = [
  'Xeno.dll', 'XenoUI.dll',
  'libcrypto-3-x64.dll', 'libcurl.dll', 'libssl-3-x64.dll',
  'xxhash.dll', 'zlib1.dll', 'zstd.dll',
]

const srcDir = path.join(__dirname, '..', '..', 'WinFormsApp1', 'bin', 'Debug', 'net8.0-windows')
const dstDir = path.join(__dirname, '..', 'bridge', 'dist')

if (!fs.existsSync(dstDir)) {
  console.error('bridge/dist not found — run build:bridge first')
  process.exit(1)
}

let copied = 0
for (const dll of deps) {
  const src = path.join(srcDir, dll)
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(dstDir, dll))
    copied++
    console.log(`  ✓ ${dll}`)
  } else {
    console.log(`  ✗ ${dll} (not found in WinForms bin)`)
  }
}
console.log(`Copied ${copied}/${deps.length} Xeno dependencies`)
