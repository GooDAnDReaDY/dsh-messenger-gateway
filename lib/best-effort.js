export function noteSuppressed(label, error) {
  if (process.env.DSH_MESSENGER_GATEWAY_DEBUG !== '1') return
  process.stderr.write('[dsh-messenger-gateway] ' + label + ': ' + String(error?.message || error) + '\n')
}
