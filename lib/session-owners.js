import { writeJsonAtomicSync, readJsonStateSync, StateCorruptError } from './storage-atomic.js'

const SESSION_OWNERS_SCHEMA_VERSION = 1

const migrateSessionOwners = (raw) => ({
  schemaVersion: SESSION_OWNERS_SCHEMA_VERSION,
  owners: raw?.owners && typeof raw.owners === 'object' ? raw.owners : (raw && typeof raw === 'object' ? raw : {}),
})

/** Persistent mapping sessionId -> conversation key (chat/topic/user scope).
 * @param {string} filePath
 * @param {{ logger?: any }} [opts]
 */
export function createSessionOwnerStore(filePath, { logger } = {}) {
  let owners = {}
  if (filePath) {
    try {
      const { data, recovered, corruptBackup } = readJsonStateSync(filePath, {
        version: SESSION_OWNERS_SCHEMA_VERSION,
        migrate: migrateSessionOwners,
      })
      if (data) owners = data.owners && typeof data.owners === 'object' ? data.owners : {}
      if (recovered) {
        logger?.warn?.(`[dsh-messenger-gateway] session owners recovered from .bak; preserved copy: ${corruptBackup}`)
      }
    } catch (err) {
      if (err instanceof StateCorruptError || err?.name === 'StateVersionError') {
        logger?.error?.(`[dsh-messenger-gateway] session owners corrupted; starting empty; preserved copy: ${err.corruptBackup || filePath}`)
      } else if (err?.code !== 'ENOENT') {
        logger?.warn?.('[dsh-messenger-gateway] session owners load error:', err?.message || err)
      }
    }
  }
  const persist = () => {
    if (!filePath) return
    try {
      writeJsonAtomicSync(filePath, { schemaVersion: SESSION_OWNERS_SCHEMA_VERSION, owners })
    } catch (err) {
      logger?.warn?.('[dsh-messenger-gateway] session owners persist error:', err?.message || err)
    }
  }
  return {
    get(sessionId) {
      if (!sessionId) return null
      const owner = owners[String(sessionId)]
      return owner ? String(owner) : null
    },
    set(sessionId, owner) {
      if (!sessionId || !owner) return false
      const id = String(sessionId)
      const value = String(owner)
      if (owners[id] === value) return true
      owners[id] = value
      persist()
      return true
    },
    remove(sessionId) {
      if (!sessionId) return false
      const id = String(sessionId)
      if (!(id in owners)) return false
      delete owners[id]
      persist()
      return true
    },
    all() {
      return { ...owners }
    },
  }
}
