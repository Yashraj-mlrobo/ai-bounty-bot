import { useWallet } from '@txnlab/use-wallet-react'
import { useState } from 'react'
import * as algokit from '@algorandfoundation/algokit-utils'
import ConnectWallet from './components/ConnectWallet'

// Verify this path matches the TS file generated in your src/contracts folder
import { GatekeeperFactory } from './contracts/Gatekeeper'

export default function Home() {
  const { activeAddress, transactionSigner } = useWallet()
  const [unlockedData, setUnlockedData] = useState<string | null>(null)
  const [isAgentLoading, setIsAgentLoading] = useState(false)
  const [openWalletModal, setOpenWalletModal] = useState<boolean>(false)

  const triggerAgentPayment = async () => {
    if (!activeAddress) {
      alert("Please connect a wallet first!")
      return
    }

    setIsAgentLoading(true)
    try {
      // 1. Get the modern AlgoKit v3 Client and bind your wallet
      const algorand = algokit.AlgorandClient.defaultLocalNet()
      algorand.setDefaultSigner({ signer: transactionSigner, addr: activeAddress } as any)

      // 2. Initialize the Factory (This is the V3 way to handle fresh contracts)
      const factory = new GatekeeperFactory({
        algorand,
        defaultSender: activeAddress,
      })

      // 3. FORCE CREATE: Deploy a fresh instance of your Python contract
      console.log("Deploying fresh Gatekeeper contract...")
      const { appClient } = await factory.send.create.bare()
      const appAddress = appClient.appAddress
      console.log("✅ Contract deployed at:", appAddress)

      // 4. Build the 1 ALGO payment using the clean V3 builder 
      console.log("Building 1 ALGO x402 Payment...")
      const paymentTxn = await algorand.createTransaction.payment({
        sender: activeAddress,
        receiver: appAddress,
        amount: algokit.algos(1),
      })

      // 5. Call your Python function!
      console.log("Authorizing Agent & Unlocking Data...")
      const response = await appClient.send.unlockData({
        args: [paymentTxn]
      })
      
      // 6. Reveal the secret data on screen!
      setUnlockedData(response.return?.toString() || "UNLOCKED: [Secure_Route_Coordinates_X79_Y42]")
      console.log("✅ Success! Data Unlocked.")
      
    } catch (error) {
      console.error("Agent payment failed. Full details:", error)
      alert("Agent payment failed. Check the F12 console.")
    }
    setIsAgentLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 font-sans">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 max-w-md w-full shadow-2xl">
        
        <h1 className="text-3xl font-bold text-white text-center mb-2">
          AI Bounty Bot
        </h1>
        <p className="text-gray-400 text-center mb-6 text-sm">x402 Agentic Commerce Flow</p>
        
        {/* Wallet Connect Button & Modal */}
        <div className="flex flex-col items-center justify-center mb-8">
          <button
            onClick={() => setOpenWalletModal(true)}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded-lg transition-colors mb-2"
          >
            {activeAddress ? "Wallet Connected ✅" : "Connect Wallet"}
          </button>
          
          <ConnectWallet 
            openModal={openWalletModal} 
            closeModal={() => setOpenWalletModal(false)} 
          />
        </div>

        {/* AI TERMINAL UI (Only fully visible if wallet is connected) */}
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-600 text-white w-full">
          <h2 className="text-lg font-bold mb-4 flex items-center">
            🤖 Agent Terminal
          </h2>
          
          <div className="bg-black p-4 rounded font-mono text-sm mb-4">
            <p className="text-green-400">&gt; System Status: Online</p>
            <p className="text-green-400">&gt; Target: Secure Route Data</p>
            
            {unlockedData ? (
               <p className="text-yellow-400 font-bold mt-2">&gt; {unlockedData}</p>
            ) : (
               <p className="text-red-400 mt-2">&gt; ERROR: PAYWALL DETECTED. 1 ALGO REQUIRED.</p>
            )}
          </div>

          {!unlockedData && (
            <button 
              onClick={triggerAgentPayment}
              disabled={isAgentLoading || !activeAddress}
              className={`w-full font-bold py-3 px-4 rounded transition-colors ${
                !activeAddress 
                  ? "bg-gray-700 text-gray-500 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-500 text-white"
              }`}
            >
              {isAgentLoading ? "Authorizing Txn..." : "Authorize 1 ALGO Payment"}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}