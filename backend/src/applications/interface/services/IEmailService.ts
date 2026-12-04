export interface VerificationEmailInput {
  email: string;
  name: string;
  token: string;
}

export interface IEmailService {
  sendVerificationEmail(input: VerificationEmailInput): Promise<void>;
}
