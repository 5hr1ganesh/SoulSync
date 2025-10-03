import { useState, useEffect } from 'react';
import { Aptos, AptosConfig, Network } from '@aptos-labs/ts-sdk';
import { createLightNode, createEncoder, createDecoder, waitForRemotePeer } from '@waku/sdk';

const MODULE_ADDRESS = '0x8308bf0b672923bc8f99fcf5f018002d2bcc72d24eec1326186d4dd109611c6b';

function App() {
  const [userAddress, setUserAddress] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [chatPartner, setChatPartner] = useState('');
  const [messages, setMessages] = useState<{from: string, text: string}[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [waku, setWaku] = useState<any>(null);

  useEffect(() => {
    const initWaku = async () => {
      const node = await createLightNode({ defaultBootstrap: true });
      await node.start();
      await waitForRemotePeer(node);
      setWaku(node);
    };
    initWaku();
  }, []);

  const verifyUser = async () => {
    if (!userAddress) return;
    const config = new AptosConfig({ network: Network.MAINNET });
    const aptos = new Aptos(config);
    try {
      const payload = {
        function: `${MODULE_ADDRESS}::soul_nft::has_valid_nft` as `${string}::${string}::${string}`,
        typeArguments: [],
        functionArguments: [userAddress],
      };
      const result = await aptos.view({ payload });
      setIsVerified(result[0] as boolean);
    } catch (error) {
      console.error('Verification failed:', error);
      setIsVerified(false);
    }
  };

  const startChat = async () => {
    if (!waku || !chatPartner) return;
    const contentTopic = `/chat/${[userAddress, chatPartner].sort().join('/')}`;
    const encoder = createEncoder({ contentTopic, routingInfo: {} as any });
    const decoder = createDecoder(contentTopic, {} as any);

    // Subscribe to messages
    const subscription = await waku.filter.createSubscription();
    subscription.subscribe([decoder], (msg: any) => {
      const text = new TextDecoder().decode(msg.payload);
      const from = msg.payloadAsUtf8?.split(':')[0] || 'unknown';
      setMessages(prev => [...prev, { from, text: text.split(':')[1] || text }]);
    });

    // To send message
    const sendMessage = async (text: string) => {
      const payload = new TextEncoder().encode(`${userAddress}:${text}`);
      await waku.lightPush.send(encoder, { payload });
      setMessages(prev => [...prev, { from: userAddress, text }]);
    };

    // Expose sendMessage to component
    (window as any).sendMessage = sendMessage;
  };

  const handleSend = () => {
    if ((window as any).sendMessage) {
      (window as any).sendMessage(newMessage);
      setNewMessage('');
    }
  };

  if (!isVerified) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>SoulSync Chat</h1>
        <input
          type="text"
          placeholder="Enter your wallet address"
          value={userAddress}
          onChange={(e) => setUserAddress(e.target.value)}
        />
        <button onClick={verifyUser}>Verify</button>
        {!isVerified && userAddress && <p>Not verified. Please ensure you have a valid SoulSync NFT.</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>SoulSync Chat - Verified User: {userAddress}</h1>
      <div>
        <input
          type="text"
          placeholder="Enter chat partner's address"
          value={chatPartner}
          onChange={(e) => setChatPartner(e.target.value)}
        />
        <button onClick={startChat}>Start Chat</button>
      </div>
      <div style={{ marginTop: '20px', border: '1px solid #ccc', height: '300px', overflowY: 'scroll' }}>
        {messages.map((msg, i) => (
          <p key={i}><strong>{msg.from}:</strong> {msg.text}</p>
        ))}
      </div>
      <div>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}

export default App;
