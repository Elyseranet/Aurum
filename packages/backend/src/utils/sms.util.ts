// TODO: replace with Twilio / Vonage / etc.
// npm install twilio -w packages/backend
export class SmsService {
  async sendOtp(to: string, code: string): Promise<void> {
    console.log(`[SmsService] Sending OTP to ${to}: ${code}`)
    // Example Twilio setup (uncomment and configure when ready):
    // const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN)
    // await client.messages.create({
    //   from: process.env.TWILIO_FROM,
    //   to,
    //   body: `Votre code Aurum : ${code} (valable 10 minutes)`,
    // })
  }
}

export const smsService = new SmsService()
