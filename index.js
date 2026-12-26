import makeWASocket from './packages/baileys/lib/index.js'
import { useMultiFileAuthState, getInteractiveResponse } from './packages/baileys/lib/Utils/index.js'
import readline from 'node:readline/promises'

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth')

  let phone = ''

  if (!state.creds.registered) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })

    phone = await rl.question('Nomor WhatsApp (628xxx): ')
    rl.close()
  }

  const sock = makeWASocket({
    auth: state,
    autoConnect: false
  })

  sock.ev.on('creds.update', saveCreds)

  let requested = false

  sock.ev.on('connection.update', async ({ connection, qr, lastDisconnect }) => {
    if (qr && !requested && phone) {
      requested = true

      try {
        const code = await sock.requestPairingCode(phone.trim())
        console.log('\nPAIRING CODE:', code)
        console.log('Masukkan kode melalui menu Perangkat tertaut.')
      } catch (error) {
        requested = false
        console.error('PAIRING ERROR:', error.message)
      }
    }

    if (connection) {
      console.log('Connection:', connection)
    }

    if (lastDisconnect?.error) {
      console.log('Disconnect:', lastDisconnect.error.message)
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const m of messages) {
      if (!m.message || m.key.fromMe) continue

      const jid = m.key.remoteJid
      if (!jid) continue

      try {
        const interactive = getInteractiveResponse(m)

        if (interactive) {
          console.log('BUTTON RESPONSE:', interactive)

          if (interactive.id === 'test_ping') {
            await sock.sendMessage(jid, {
              text: 'PONG! Tombol interaktif berhasil direspons.'
            })
          } else if (interactive.id === 'test_info') {
            await sock.sendMessage(jid, {
              text: `Tombol berhasil dibaca!\nID: ${interactive.id}\nTeks: ${interactive.text}\nTipe: ${interactive.type}`
            })
          } else {
            await sock.sendMessage(jid, {
              text: `Respons tombol diterima.\nID: ${interactive.id}`
            })
          }

          continue
        }

        const text =
          m.message.conversation ||
          m.message.extendedTextMessage?.text ||
          ''

        const command = text.trim().toLowerCase()

        if (command === '.ping') {
          const startTime = Date.now()

          await sock.sendMessage(jid, {
            text: `PONG!\nRespons bot: ${Date.now() - startTime} ms`
          })
        }

        else if (command === '.test') {
          await sock.sendMessage(jid, {
            text: 'Tes pesan teks berhasil!\nBaileys dapat menerima dan mengirim pesan.'
          })
        }

        else if (command === '.menu') {
          await sock.sendMessage(jid, {
            replyButtons: {
              body: 'Pengujian fitur interaktif Baileys',
              footer: 'Cintaa-Baileys Testing',
              buttons: [
                { id: 'test_ping', text: 'Tes Ping' },
                { id: 'test_info', text: 'Tes Info' }
              ]
            }
          })
        }
      } catch (error) {
        console.error('MESSAGE ERROR:', error)
      }
    }
  })

  await sock.connect()
  console.log('WhatsApp berhasil terhubung!')
}

start().catch(error => {
  console.error('ERROR:', error)
})
