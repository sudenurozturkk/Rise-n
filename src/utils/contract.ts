import {
  Contract as SorobanContract,
  Networks,
  xdr,
  Address,
  nativeToScVal,
  scValToNative,
  Server,
  TransactionBuilder,
  Operation,
  Memo,
  TimeoutInfinite,
} from '@stellar/stellar-sdk'
import { signTransaction } from '@stellar/freighter-api'

const NETWORK_PASSPHRASE = import.meta.env.VITE_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015'
const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://soroban-testnet.stellar.org:443'

export class Contract {
  private contractId: string
  private server: Server
  private networkPassphrase: string

  constructor(contractId: string) {
    this.contractId = contractId
    this.networkPassphrase = NETWORK_PASSPHRASE
    this.server = new Server(RPC_URL, { allowHttp: true })
  }

  private async invokeFunction(
    functionName: string,
    args: xdr.ScVal[] = []
  ): Promise<any> {
    try {
      const { getUserInfo } = await import('@stellar/freighter-api')
      const userInfo = await getUserInfo()
      if (!userInfo) {
        throw new Error('Wallet not connected')
      }

      const sourceAccount = await this.server.getAccount(userInfo.publicKey)
      
      const contractAddress = Address.fromString(this.contractId)
      const contract = new SorobanContract(contractAddress)
      
      const operation = contract.call(functionName, ...args)
      
      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(operation)
        .setTimeout(TimeoutInfinite)
        .addMemo(Memo.none())
        .build()

      const signedTx = await signTransaction(transaction.toXDR(), {
        network: this.networkPassphrase,
        accountToSign: userInfo.publicKey,
      })

      const tx = TransactionBuilder.fromXDR(signedTx, this.networkPassphrase)
      const txResponse = await this.server.sendTransaction(tx)

      return txResponse
    } catch (error) {
      console.error(`Error invoking ${functionName}:`, error)
      throw error
    }
  }

  private async callViewFunction(
    functionName: string,
    args: xdr.ScVal[] = []
  ): Promise<any> {
    try {
      const contractAddress = Address.fromString(this.contractId)
      const contract = new SorobanContract(contractAddress)
      
      const operation = contract.call(functionName, ...args)
      const result = await this.server.simulateTransaction(operation)
      
      if (result.result && result.result.retval) {
        return scValToNative(result.result.retval)
      }
      return null
    } catch (error) {
      console.error(`Error calling view ${functionName}:`, error)
      throw error
    }
  }

  // Contract initialization
  async initContract(
    landlord: string,
    tenant: string,
    token: string,
    monthlyRent: bigint,
    depositAmount: bigint,
    totalMonths: number
  ) {
    return this.invokeFunction('init_contract', [
      nativeToScVal(Address.fromString(landlord), { type: 'address' }),
      nativeToScVal(Address.fromString(tenant), { type: 'address' }),
      nativeToScVal(Address.fromString(token), { type: 'address' }),
      nativeToScVal(monthlyRent, { type: 'i128' }),
      nativeToScVal(depositAmount, { type: 'i128' }),
      nativeToScVal(totalMonths, { type: 'u32' }),
    ])
  }

  // Deposit operations
  async payDeposit() {
    return this.invokeFunction('pay_deposit')
  }

  // Contract activation
  async activateContract() {
    return this.invokeFunction('activate_contract')
  }

  // Rent operations
  async payRent(month: number) {
    return this.invokeFunction('pay_rent', [
      nativeToScVal(month, { type: 'u32' }),
    ])
  }

  async payRentWithLateFee(month: number) {
    return this.invokeFunction('pay_rent_with_late_fee', [
      nativeToScVal(month, { type: 'u32' }),
    ])
  }

  async approveRentForMonth(month: number) {
    return this.invokeFunction('approve_rent_for_month', [
      nativeToScVal(month, { type: 'u32' }),
    ])
  }

  // Deposit settlement
  async settleDeposit(landlordShare: bigint, tenantShare: bigint) {
    return this.invokeFunction('settle_deposit', [
      nativeToScVal(landlordShare, { type: 'i128' }),
      nativeToScVal(tenantShare, { type: 'i128' }),
    ])
  }

  // Advanced features
  async applyDiscount(amount: bigint) {
    return this.invokeFunction('apply_discount', [
      nativeToScVal(amount, { type: 'i128' }),
    ])
  }

  async setLateFeeRate(rate: bigint) {
    return this.invokeFunction('set_late_fee_rate', [
      nativeToScVal(rate, { type: 'i128' }),
    ])
  }

  async signContract() {
    return this.invokeFunction('sign_contract')
  }

  async initiateTenantTransfer(newTenant: string) {
    return this.invokeFunction('initiate_tenant_transfer', [
      nativeToScVal(Address.fromString(newTenant), { type: 'address' }),
    ])
  }

  async acceptTenantTransfer() {
    return this.invokeFunction('accept_tenant_transfer')
  }

  async cancelTenantTransfer() {
    return this.invokeFunction('cancel_tenant_transfer')
  }

  // View functions
  async getStatus() {
    return this.callViewFunction('get_status')
  }

  async getTenantScore() {
    return this.callViewFunction('get_tenant_score')
  }

  async getLandlordScore() {
    return this.callViewFunction('get_landlord_score')
  }

  async getTenantBadges() {
    return this.callViewFunction('get_tenant_badges')
  }

  async getRentStatusForMonth(month: number) {
    return this.callViewFunction('get_rent_status_for_month', [
      nativeToScVal(month, { type: 'u32' }),
    ])
  }

  async isFullySigned() {
    return this.callViewFunction('is_fully_signed')
  }

  async getContractData() {
    return this.callViewFunction('get_contract_data')
  }
}

