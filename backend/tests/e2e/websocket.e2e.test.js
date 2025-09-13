/**
 * E2E WebSocket test: verifies message and presence events between two clients
 */

// Use real socket.io server for this E2E test (override global mock from jest.setup)
jest.resetModules();
jest.unmock('socket.io');
jest.unmock('socket.io-client');

// Clear any cached modules to ensure we get fresh instances
beforeEach(() => {
  jest.resetModules();
});

const ioClient = require('socket.io-client');
const jwt = require('jsonwebtoken');

// Import server components - must be after unmocking
const { app, server } = require('../../server');
const { socketManager } = require('../../src/websocket/socketManager');

const PORT = process.env.TEST_PORT || 5051;
const WS_URL = `http://localhost:${PORT}`;

function createToken(userId, email) {
  return jwt.sign({ id: userId, email }, process.env.JWT_SECRET || 'test-jwt-secret-key-for-testing-only');
}

function connectClient(userId, email) {
  const token = createToken(userId, email);
  const socket = ioClient(WS_URL, {
    transports: ['websocket'],
    forceNew: true,
    reconnection: false,
    auth: { token: token },
  });
  return { socket, token };
}

// Set a longer timeout for all tests in this file
jest.setTimeout(120000); // 2 minutes

describe('WebSocket E2E: chat and presence', () => {
  let clientA, clientB;

  beforeAll(async () => {
    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.SKIP_DB = 'true';
    process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
    
    // Start server on test port
    if (server.listening) {
      await new Promise((resolve) => server.close(resolve));
    }
    
    await new Promise((resolve) => {
      server.listen(PORT, () => {
        console.log(`Test server listening on port ${PORT}`);
        resolve();
      });
    });
    
    // Verify server is listening
    if (!server.listening) {
      throw new Error('HTTP server failed to start listening');
    }
    
    // Initialize socket manager for tests
    const io = socketManager.initialize(server);
    console.log('Socket.IO initialized for tests');
  }, 10000); // 10 second timeout for server startup

  afterAll(async () => {
    // Disconnect any remaining clients
    if (clientA?.connected) clientA.disconnect();
    if (clientB?.connected) clientB.disconnect();
    
    // Close server
    if (server.listening) {
      await new Promise((resolve) => server.close(resolve));
      console.log('Test server closed');
    }
  }, 5000); // 5 second timeout for cleanup

  test('should connect two clients and exchange messages and presence', async () => {
    jest.setTimeout(60000); // Increase timeout to 60 seconds
    const events = { a: [], b: [] };

    const { socket: a } = connectClient('user-a', 'a@example.com');
    const { socket: b } = connectClient('user-b', 'b@example.com');

    clientA = a; clientB = b;

    const aConnected = new Promise((resolve) => a.on('connected', resolve));
    const bConnected = new Promise((resolve) => b.on('connected', resolve));

    a.on('user_presence_updated', (p) => events.a.push(['presence', p]));
    b.on('user_presence_updated', (p) => events.b.push(['presence', p]));

    const msgReceivedByB = new Promise((resolve) => b.on('message_received', (payload) => resolve(payload)));
    const msgSentAckToA = new Promise((resolve) => a.on('message_sent', (payload) => resolve(payload)));

    await Promise.all([aConnected, bConnected]);

    // A sends message to B
    const payload = { recipientId: 'user-b', content: 'hello from A', room: `user:user-b` };
    a.emit('send_message', payload);

    const [received, ack] = await Promise.all([msgReceivedByB, msgSentAckToA]);

    expect(received).toMatchObject({ recipientId: 'user-b', content: 'hello from A' });
    expect(ack).toMatchObject({ recipientId: 'user-b', content: 'hello from A' });

    // Update presence
    a.emit('update_presence', { status: 'away' });
    b.emit('update_presence', { status: 'online' });

    // small wait for presence events to propagate
    await new Promise((r) => setTimeout(r, 200));

    expect(events.a.some(([t, p]) => t === 'presence' && p.status === 'away')).toBe(true);
    expect(events.b.some(([t, p]) => t === 'presence' && p.status === 'online')).toBe(true);

    a.disconnect();
    b.disconnect();
  });
});
