import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// La dirección corta va impresa en historias y publicaciones: debe seguir
// llevando al registro de la prueba con el código ya escrito.
describe('dirección corta /5dias', () => {
  const config = readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8')

  it('redirige de forma temporal a la prueba de Numerathum con NUME5', () => {
    expect(config).toMatch(
      /source: '\/5dias\/',\s*destination: 'https:\/\/numerathum\.numerologia-cotidiana\.com\/trial\?code=NUME5',\s*permanent: false/
    )
  })
})
