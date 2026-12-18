import { test, expect } from '@mobilewright/test';
import { Env } from '../support/enums';
import type { RunConfig } from '../support/interfaces';

export interface PlayerData {
  customerId?: string;
  email: string;
  password: string;
}

export interface CustomPlayerData {
  email?: string;
}

export interface RegistrationOptions {
  funded: boolean;
}

/** Creates players through the customer API (no UI), the way the app's backend registers them. */
export class Registration {
  private readonly defaultOptions: RegistrationOptions = { funded: false };

  constructor(private readonly config: RunConfig) {}

  async registerNewPlayer(options?: Partial<RegistrationOptions>, customData?: CustomPlayerData): Promise<PlayerData> {
    const { funded } = { ...this.defaultOptions, ...options };

    switch (this.config.env) {
      case Env.Prod: {
        // Players cannot be funded on prod: the scenario is skipped, nothing is registered.
        if (funded) {
          console.log("You can't fund a player on prod env. Skipping this scenario.");
          test.skip(true, "You can't fund a player on prod env");
        }
        return this.createUser(customData);
      }
      case Env.Qa: {
        const player = await this.createUser(customData);
        if (funded) await this.fundUser(player);
        return player;
      }
      default:
        throw new Error(`Unsupported environment: ${this.config.env}`);
    }
  }

  private async createUser(customData?: CustomPlayerData): Promise<PlayerData> {
    const { config } = this;
    const baseUrl = process.env[config.customerApiUrlVar];
    expect(baseUrl, `Set ${config.customerApiUrlVar} in .env`).toBeTruthy();
    // A QA run must never hit prod, and a prod run must never hit QA.
    expect(baseUrl!.includes('igaming-prod'), `${config.customerApiUrlVar} does not match the ${config.env} project`).toBe(config.env === Env.Prod);

    const email = customData?.email ?? this.generateEmail();
    const response = await fetch(`${baseUrl}/Registration?registerForCleanup=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', brand: config.brand, jurisdiction: config.jurisdiction },
      body: JSON.stringify({
        Subscriptions: { Email: email },
        ...config.extraRegistrationData,
      }),
    });

    expect(response.status).toBe(200);

    const createdPlayer = await response.json();
    expect(createdPlayer.CustomerId).toBeTruthy();
    const player = {
      customerId: createdPlayer.CustomerId,
      email,
      password: JSON.parse(createdPlayer.CustomerData).Credential.Password,
    };

    console.log(`[${config.name}-${config.env}]`);
    console.log('player email: ', player.email);
    console.log('player customer ID: ', player.customerId);
    console.log('player password: ', player.password);
    return player;
  }

  // Credits the wallet through the wallet transfer service.
  private async fundUser(player: PlayerData, amount = '10') {
    const { config } = this;
    const { funding } = config;
    if (!funding) throw new Error(`Players cannot be funded on ${config.env}.`);
    const accountUrl = process.env[funding.accountUrlVar];
    const transferUrl = process.env[funding.transferUrlVar];
    expect(accountUrl && transferUrl, `Set ${funding.accountUrlVar} and ${funding.transferUrlVar} in .env`).toBeTruthy();

    const accountResponse = await fetch(`${accountUrl}?BrandId=${config.brandId}&CustomerId=${player.customerId}`, {
      headers: { accept: 'application/json' },
    });
    expect(accountResponse.status).toBe(200);

    const account = await accountResponse.json();
    expect(account.walletAccountId).toBeTruthy();
    const currency = account.currencyCode ?? account.currency;

    const transferResponse = await fetch(transferUrl!, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: '"http://betsson.com/Wallet1.3/WalletTransferService/IWalletTransferService/TransferToAccount"',
      },
      body: `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wal="http://betsson.com/Wallet1.3/WalletTransferService/">
  <soapenv:Header/>
  <soapenv:Body>
    <wal:TransferToAccount>
      <wal:providerName>Payment</wal:providerName>
      <wal:brandName>${config.brand}</wal:brandName>
      <wal:accountId>${account.walletAccountId}</wal:accountId>
      <wal:amount>${Number(amount).toFixed(2)}</wal:amount>
      <wal:currency>${currency}</wal:currency>
      <wal:externalTransactionId>qa-fund-${Date.now()}-${Math.floor(Math.random() * 100000)}</wal:externalTransactionId>
      <wal:comment>QA automation fund</wal:comment>
      <wal:isRepeatable>true</wal:isRepeatable>
      <wal:transferType>Deposit</wal:transferType>
    </wal:TransferToAccount>
  </soapenv:Body>
</soapenv:Envelope>`,
    });
    const transferResult = await transferResponse.text(); // the wallet service answers with SOAP/XML, not JSON
    expect(transferResponse.status).toBe(200);
    expect(transferResult).not.toMatch(/Fault|faultcode|does not exist/i);
    console.log(`[${config.name}-${config.env}] credited ${amount} ${currency} to the player`);
  }

  private generateEmail() {
    const { name, env } = this.config;
    const stamp = new Date().toISOString().replace(/\D/g, '');
    const random = Math.random().toString(36).slice(2, 8);
    return `${name}-${env}${stamp}${random}@betssongroup.com`.toLowerCase();
  }
}
