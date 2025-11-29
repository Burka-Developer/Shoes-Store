import mysql from "mysql2/promise"

type QueryExecutor = mysql.Pool | mysql.PoolConnection

declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: mysql.Pool | undefined
}

export function getPool() {
  if (!global.__mysqlPool) {
    const { DATABASE_URL, MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_SSL, MYSQL_SSL_CA, MYSQL_CONNECTION_LIMIT, MYSQL_CONNECT_TIMEOUT } = process.env
    // Prefer DATABASE_URL if provided (e.g., mysql://user:pass@host:3306/db?params)
    if (DATABASE_URL && DATABASE_URL.startsWith("mysql://")) {
      // Parse the DATABASE_URL into PoolOptions and inspect query params for SSL hints
      const url = new URL(DATABASE_URL)
      const host = url.hostname
      const port = url.port ? Number(url.port) : 3306
      const database = url.pathname.replace(/^\//, "")
      const user = decodeURIComponent(url.username)
      const password = decodeURIComponent(url.password)
      // Detect SSL from env OR common query params used by providers (ssl, sslmode, sslaccept, tls)
      const qp = url.searchParams
      const qpSsl = [
        qp.get("ssl"),
        qp.get("sslmode"),
        qp.get("sslaccept"),
        qp.get("tls"),
      ]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase())
        .join(",")
      const enableSsl = (MYSQL_SSL || "").toLowerCase() === "true" || /true|required|require|strict|verify|preferred/.test(qpSsl)
      const ca = MYSQL_SSL_CA && MYSQL_SSL_CA.trim().length > 0 ? MYSQL_SSL_CA : undefined

      global.__mysqlPool = mysql.createPool({
        host,
        port,
        database,
        user,
        password,
        connectionLimit: MYSQL_CONNECTION_LIMIT ? Number(MYSQL_CONNECTION_LIMIT) : 10,
        connectTimeout: MYSQL_CONNECT_TIMEOUT ? Number(MYSQL_CONNECT_TIMEOUT) : 10000,
        waitForConnections: true,
        enableKeepAlive: true as any,
        ssl: enableSsl
          ? ca
            ? { ca, rejectUnauthorized: false }
            : { rejectUnauthorized: false }
          : undefined,
      })
    } else {
      // Fall back to discrete MYSQL_* vars
      if (!MYSQL_HOST || !MYSQL_DATABASE || !MYSQL_USER) {
        throw new Error("Missing MySQL environment variables: MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER or DATABASE_URL")
      }

      const enableSsl = (MYSQL_SSL || "false").toLowerCase() === "true"
      const ca = MYSQL_SSL_CA && MYSQL_SSL_CA.trim().length > 0 ? MYSQL_SSL_CA : undefined
      global.__mysqlPool = mysql.createPool({
        host: MYSQL_HOST,
        port: MYSQL_PORT ? Number(MYSQL_PORT) : 3306,
        database: MYSQL_DATABASE,
        user: MYSQL_USER,
        password: MYSQL_PASSWORD,
        connectionLimit: MYSQL_CONNECTION_LIMIT ? Number(MYSQL_CONNECTION_LIMIT) : 10,
        connectTimeout: MYSQL_CONNECT_TIMEOUT ? Number(MYSQL_CONNECT_TIMEOUT) : 10000,
        waitForConnections: true,
        enableKeepAlive: true as any,
        ssl: enableSsl
          ? ca
            ? { ca, rejectUnauthorized: false }
            : { rejectUnauthorized: false }
          : undefined,
      })
    }
  }
  return global.__mysqlPool
}

export async function query<T = any>(sql: string, params: any[] = [], executor?: QueryExecutor) {
  const runner = executor ?? getPool()
  const [rows] = await runner.execute(sql, params)
  return rows as T
}

export async function withTransaction<T>(fn: (conn: mysql.PoolConnection) => Promise<T>) {
  const pool = getPool()
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await fn(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
