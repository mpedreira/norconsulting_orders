import dotenv from 'dotenv'
import Fastify from 'fastify'
import cors from '@fastify/cors'

dotenv.config({ path: '../.env' })

const tlsRejectUnauthorized = process.env.PROXY_TLS_REJECT_UNAUTHORIZED ?? 'true'
if (tlsRejectUnauthorized.toLowerCase() === 'false') {
  // Dev-only escape hatch for corporate/self-signed certificates.
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

const server = Fastify({ logger: true })

const port = Number(process.env.PROXY_PORT ?? 8787)
const upstreamBaseUrl = process.env.PROXY_UPSTREAM_BASE_URL ?? 'https://inditexorders.nortconsulting.com/api'
const apiKey = process.env.PROXY_API_KEY
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? '*'

await server.register(cors, {
  origin: frontendOrigin === '*' ? true : frontendOrigin,
})

server.get('/health', async () => ({
  status: 'ok',
  upstreamBaseUrl,
  hasApiKey: Boolean(apiKey),
}))

server.get('/api/*', async (request, reply) => {
  if (!apiKey) {
    reply.status(500)
    return { success: false, message: 'PROXY_API_KEY no configurada' }
  }

  const wildcard = (request.params as { '*': string })['*']
  const targetUrl = new URL(`${upstreamBaseUrl.replace(/\/$/, '')}/${wildcard}`)

  const queryParams = request.query as Record<string, string | string[] | undefined>
  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined) {
      return
    }
    if (Array.isArray(value)) {
      value.forEach((arrayValue) => targetUrl.searchParams.append(key, arrayValue))
      return
    }
    targetUrl.searchParams.set(key, value)
  })

  let upstreamResponse: Response
  try {
    upstreamResponse = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
    })
  } catch (error: unknown) {
    request.log.error(error)
    const message = error instanceof Error ? error.message : 'Unknown upstream fetch error'
    reply.status(502)
    return {
      success: false,
      code: 'UPSTREAM_FETCH_FAILED',
      message,
      hint:
        tlsRejectUnauthorized.toLowerCase() === 'false'
          ? 'Comprueba conectividad hacia el upstream.'
          : 'Si estas en red corporativa con certificados propios, configura PROXY_TLS_REJECT_UNAUTHORIZED=false en .env para desarrollo local.',
    }
  }

  const contentType = upstreamResponse.headers.get('content-type') ?? ''
  reply.status(upstreamResponse.status)

  if (contentType.includes('application/json')) {
    return upstreamResponse.json()
  }

  return upstreamResponse.text()
})

server.listen({ port, host: '0.0.0.0' }).catch((error: unknown) => {
  server.log.error(error)
  process.exit(1)
})
