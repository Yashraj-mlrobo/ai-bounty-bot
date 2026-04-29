from algopy import ARC4Contract, String, gtxn, Global
from algopy.arc4 import abimethod

class Gatekeeper(ARC4Contract):
    
    @abimethod
    def unlock_data(self, payment: gtxn.PaymentTransaction) -> String:
        """
        The AI Agent must send a payment transaction grouped with this application call.
        """
        # 1. Verify the payment is sent to the smart contract address
        assert payment.receiver == Global.current_application_address, "Payment must be sent to the Gatekeeper."
        
        # 2. Verify the micro-transaction amount (1 ALGO = 1,000,000 microALGOs)
        assert payment.amount >= 1_000_000, "Insufficient funds. Minimum 1 ALGO required."
        
        # 3. If checks pass, release the "locked" data back to the agent
        return String("UNLOCKED: [Secure_Route_Coordinates_X79_Y42]")