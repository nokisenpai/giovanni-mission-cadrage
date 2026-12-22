import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { BlockList } from 'node:net'
import { networkInterfaces } from 'node:os'
import { serveFile } from './preview-files.js'

const address = process.argv[2]
const wifi = Object.values(networkInterfaces()).flat().find(item =>
  item.family === 'IPv4' && item.address === address && item.cidr &&
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))
if (!wifi) throw new Error('Specify a private IPv4 address of this PC, e.g. npm run preview -- 192.168.0.9')

const subnet = new BlockList()
subnet.addSubnet(address, Number(wifi.cidr.split('/')[1]))
const token = process.argv[3] ?? randomBytes(9).toString('base64url')
if (!/^[\w-]{12}$/.test(token)) throw new Error('Invalid preview link')
const route = '/' + token
const port = 8080

// Relative asset URLs stay under the private link. Never expose the workspace root.
const server = createServer((request, response) => {
  if (!subnet.check(request.socket.remoteAddress) ||
      !['GET', 'HEAD'].includes(request.method)) return response.writeHead(404).end()
  const path = request.url.split('?')[0]
  if (path === route) return response.writeHead(302, { Location: route + '/' }).end()
  if (!path.startsWith(route + '/')) return response.writeHead(404).end()
  serveFile(path.slice(route.length + 1) || 'index.html', request, response)
})

server.listen(port, address, () => {
  console.log('http://' + address + ':' + port + route)
  console.log('This preview stops after 8 hours. Press Ctrl+C to stop it earlier.')
  setTimeout(() => server.close(), 8 * 60 * 60 * 1000).unref()
})
