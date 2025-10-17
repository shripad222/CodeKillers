// Writes google-services.json from the EAS secret GOOGLE_SERVICES_JSON if the file is missing.
// Supports raw JSON or base64-encoded content in the env var.
const fs = require('fs')
const path = require('path')

async function main() {
  const target = path.join(process.cwd(), 'google-services.json')
  if (fs.existsSync(target)) {
    console.log('[write-google-services] google-services.json already exists, skipping')
    return
  }
  const input = process.env.GOOGLE_SERVICES_JSON
  if (!input) {
    console.error('[write-google-services] GOOGLE_SERVICES_JSON env var not set; cannot create google-services.json')
    process.exit(1)
    return
  }
  let content = input
  try {
    if (!input.trim().startsWith('{')) {
      content = Buffer.from(input, 'base64').toString('utf8')
    }
    JSON.parse(content) // validate
  } catch (e) {
    console.error('[write-google-services] Provided GOOGLE_SERVICES_JSON is not valid JSON (raw or base64).')
    throw e
  }
  fs.writeFileSync(target, content, 'utf8')
  console.log('[write-google-services] Wrote google-services.json from env var')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
