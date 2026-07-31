const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
} = require('@aws-sdk/lib-dynamodb')

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const TABLE = process.env.TABLE_NAME
const FAMILY_ID = 'family-main'
const ALLOWED_EMAILS = (process.env.ALLOWED_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

const cors = {
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
}

const ok = (body) => ({
  statusCode: 200,
  headers: { ...cors, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const err = (status, msg) => ({
  statusCode: status,
  headers: { ...cors, 'Content-Type': 'application/json' },
  body: JSON.stringify({ error: msg }),
})

exports.handler = async (event) => {
  const method = event.requestContext.http.method
  if (method === 'OPTIONS') return { statusCode: 200, headers: cors, body: '' }

  const claims = event.requestContext?.authorizer?.jwt?.claims ?? {}
  const email = (claims.email ?? '').toLowerCase()
  console.log('JWT claims:', JSON.stringify({ email, sub: claims.sub, username: claims['cognito:username'] }))
  if (!email || !ALLOWED_EMAILS.includes(email)) {
    console.log('Blocked email:', email, '| Allowed:', ALLOWED_EMAILS)
    return err(403, 'Acesso não autorizado.')
  }

  const path = event.requestContext.http.path
  const body = event.body ? JSON.parse(event.body) : null

  try {
    if (path === '/settings') return handleSettings(method, body)

    const m = path.match(/^\/(institutions|investments|history)(\/(.+))?$/)
    if (m) {
      const prefix = { institutions: 'INSTITUTION', investments: 'INVESTMENT', history: 'HISTORY' }[m[1]]
      return handleCrud(method, prefix, m[3], body)
    }

    return err(404, 'Não encontrado.')
  } catch (e) {
    console.error(e)
    return err(500, 'Erro interno.')
  }
}

async function handleSettings(method, body) {
  if (method === 'GET') {
    const r = await ddb.send(new GetCommand({ TableName: TABLE, Key: { pk: FAMILY_ID, sk: 'SETTINGS#main' } }))
    return ok(r.Item?.data ?? { cdiAnnualRate: 15 })
  }
  if (method === 'PUT') {
    await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: FAMILY_ID, sk: 'SETTINGS#main', data: body } }))
    return ok(body)
  }
}

async function handleCrud(method, prefix, id, body) {
  if (method === 'GET') {
    const r = await ddb.send(new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: 'pk = :pk AND begins_with(sk, :p)',
      ExpressionAttributeValues: { ':pk': FAMILY_ID, ':p': `${prefix}#` },
    }))
    return ok((r.Items ?? []).map((i) => i.data))
  }
  if (method === 'POST' || method === 'PUT') {
    const entityId = id ?? body.id
    await ddb.send(new PutCommand({ TableName: TABLE, Item: { pk: FAMILY_ID, sk: `${prefix}#${entityId}`, data: body } }))
    return ok(body)
  }
  if (method === 'DELETE' && id) {
    await ddb.send(new DeleteCommand({ TableName: TABLE, Key: { pk: FAMILY_ID, sk: `${prefix}#${id}` } }))
    return ok({ deleted: id })
  }
  return { statusCode: 400, headers: cors, body: JSON.stringify({ error: 'Método inválido.' }) }
}
