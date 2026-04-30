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
      const algorand = algokit.AlgorandClient.testNet()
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
    <div className="min-h-screen bg-[#050505] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#050505] to-[#050505] flex flex-col font-sans text-white">
      
      {/* Background Glow */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* NAVBAR */}
      <nav className="relative z-20 w-full border-b border-white/[0.05] bg-[#050505]/50 backdrop-blur-xl px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold shadow-lg shadow-blue-500/20">X</div>
          <span className="font-bold tracking-widest text-sm uppercase">X402.Gateway</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-xs font-medium text-gray-400">
          <a href="#" className="hover:text-white transition-colors tracking-wide">Documentation</a>
          <a href="#" className="hover:text-white transition-colors tracking-wide">Protocol</a>
          <div className="flex items-center gap-2 bg-white/[0.03] px-3 py-1.5 rounded-full border border-white/[0.08]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></span>
            System Online
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT (Your Terminal) */}
      <main className="flex-grow flex flex-col items-center justify-center p-6 relative z-10 w-full max-w-lg mx-auto">
        <div className="w-full bg-white/[0.02] backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-8 shadow-2xl">
          
          {/* Wallet Section */}
          <div className="flex flex-col items-center mb-8">
            <button
              onClick={() => setOpenWalletModal(true)}
              className={`group relative overflow-hidden px-8 py-3 rounded-full font-bold transition-all duration-300 ${
                activeAddress 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                : "bg-white text-black hover:scale-105 active:scale-95"
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                {activeAddress ? (
                  <>Connected: {activeAddress.substring(0, 4)}...{activeAddress.substring(activeAddress.length - 4)}</>
                ) : (
                  "Connect Wallet"
                )}
              </span>
            </button>
            <ConnectWallet openModal={openWalletModal} closeModal={() => setOpenWalletModal(false)} />
          </div>

          {/* AI Terminal Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">System_Output</label>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20"></div>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/30 to-indigo-600/30 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500 blur-sm"></div>
              <div className="relative bg-[#0a0a0a] border border-white/[0.05] rounded-2xl p-6 font-mono text-sm leading-relaxed shadow-inner min-h-[140px]">
                <div className="space-y-3">
                  <p className="text-blue-400/80 font-bold flex items-center gap-3">
                    <span className="text-[9px] opacity-40">01</span>
                    SYSTEM_INIT: ONLINE
                  </p>
                  <p className="text-blue-400/80 font-bold flex items-center gap-3">
                    <span className="text-[9px] opacity-40">02</span>
                    TARGET_PROTOCOL: SECURE_DATA_FETCH
                  </p>
                  
                  <div className="pt-4 mt-4 border-t border-white/[0.05]">
                    {unlockedData ? (
                       <p className="text-emerald-400 font-bold flex items-start gap-3">
                         <span className="text-[9px] opacity-40 mt-1">03</span>
                         <span>&gt; ACCESS_GRANTED: {unlockedData}</span>
                       </p>
                    ) : (
                       <p className="text-rose-500/90 font-bold flex items-start gap-3 animate-pulse">
                         <span className="text-[9px] opacity-40 mt-1">03</span>
                         <span>&gt; ERROR: PAYWALL_ENFORCED. REQUIRE_1_ALGO.</span>
                       </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Button */}
            {!unlockedData && (
              <button 
                onClick={triggerAgentPayment}
                disabled={isAgentLoading || !activeAddress}
                className={`w-full mt-6 py-4 rounded-2xl font-bold tracking-wide transition-all duration-500 ${
                  !activeAddress 
                    ? "bg-white/[0.02] text-gray-600 cursor-not-allowed border border-white/[0.05]" 
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] active:scale-[0.98]"
                }`}
              >
                {isAgentLoading ? "Processing Transaction..." : "Unlock Agent Intelligence"}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-20 border-t border-white/[0.05] bg-black/40 py-8 mt-auto text-center">
        <p className="text-[10px] text-gray-500 uppercase tracking-[0.3em] font-bold">
          Built for the Algorand Hackathon
        </p>
        <p className="text-[10px] text-gray-600 tracking-wider mt-2">
          Empowering Agentic Commerce on Web3
        </p>
      </footer>
    </div>
  )
}