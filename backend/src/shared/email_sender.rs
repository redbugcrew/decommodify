use resend_rs::{Resend, types::CreateEmailBaseOptions};

pub trait EmailSender: Send + Sync {
    async fn send_email(&self, email: CreateEmailBaseOptions) -> Result<(), String>;
}

pub struct ResendEmailSender {
    resend: Resend,
}

impl ResendEmailSender {
    pub fn new(resend: Resend) -> Self {
        Self { resend }
    }
}

impl EmailSender for ResendEmailSender {
    async fn send_email(&self, email: CreateEmailBaseOptions) -> Result<(), String> {
        self.resend.emails.send(email).await.map(|_| ()).map_err(|e| e.to_string())
    }
}
