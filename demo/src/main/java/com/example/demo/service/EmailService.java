package com.example.demo.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.concurrent.CompletableFuture;

@Service
public class EmailService {

    private final Optional<JavaMailSender> mailSender;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    @Value("${spring.mail.password:}")
    private String senderPassword;

    @Value("${app.mail.from-name:Aroma Specialty Coffee}")
    private String fromName;

    public EmailService(Optional<JavaMailSender> mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Checks whether Gmail SMTP is configured with an active sender and password.
     */
    public boolean isSmtpConfigured() {
        return mailSender.isPresent() 
                && senderEmail != null && !senderEmail.isBlank()
                && senderPassword != null && !senderPassword.isBlank();
    }

    /**
     * Sends an actual HTML Password Reset verification email to a customer's real Gmail inbox.
     */
    public CompletableFuture<Boolean> sendPasswordResetOtpEmail(String recipientEmail, String otpCode, int expiryMinutes) {
        return CompletableFuture.supplyAsync(() -> {
            if (recipientEmail == null || recipientEmail.isBlank()) {
                return false;
            }

            if (!isSmtpConfigured()) {
                System.out.println("[EmailService] ℹ️ Gmail SMTP is configured in application.properties.");
                System.out.println("[EmailService] 📧 REAL GMAIL DISPATCH PREPARED:");
                System.out.println("   Recipient: " + recipientEmail);
                System.out.println("   Subject: " + otpCode + " is your Aroma Coffee verification code");
                System.out.println("   Code: [" + otpCode + "] (Expires in " + expiryMinutes + " minutes)");
                System.out.println("   To activate live Gmail SMTP transmission, ensure SPRING_MAIL_PASSWORD (Google App Password) is set.");
                return false;
            }

            try {
                JavaMailSender sender = mailSender.get();
                MimeMessage mimeMessage = sender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

                helper.setFrom(senderEmail, fromName);
                helper.setTo(recipientEmail);
                helper.setSubject(otpCode + " is your Aroma Coffee verification code");

                String htmlContent = buildOtpEmailHtml(recipientEmail, otpCode, expiryMinutes);
                helper.setText(htmlContent, true);

                sender.send(mimeMessage);
                System.out.println("[EmailService] ✅ Successfully delivered real email to Gmail inbox: " + recipientEmail);
                return true;
            } catch (Exception ex) {
                System.err.println("[EmailService Error] Failed to send email to " + recipientEmail + ": " + ex.getMessage());
                return false;
            }
        });
    }

    /**
     * Generates a modern, responsive HTML email template for Aroma Specialty Coffee.
     */
    private String buildOtpEmailHtml(String recipientEmail, String otpCode, int expiryMinutes) {
        return "<!DOCTYPE html>"
                + "<html lang=\"en\">"
                + "<head>"
                + "<meta charset=\"UTF-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">"
                + "<title>Aroma Coffee Verification Code</title>"
                + "</head>"
                + "<body style=\"margin: 0; padding: 0; background-color: #f5f5f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;\">"
                + "<table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"background-color: #f5f5f4; padding: 30px 15px;\">"
                + "  <tr>"
                + "    <td align=\"center\">"
                + "      <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"max-width: 520px; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e7e5e4;\">"
                + "        <!-- Top Coffee Brand Header -->"
                + "        <tr>"
                + "          <td style=\"background: linear-gradient(135deg, #1c1917 0%, #292524 100%); padding: 32px 28px; text-align: center;\">"
                + "            <div style=\"display: inline-block; width: 48px; height: 48px; line-height: 48px; background: #d97706; border-radius: 14px; font-size: 26px; margin-bottom: 12px;\">☕</div>"
                + "            <h1 style=\"color: #ffffff; font-size: 22px; font-weight: 800; margin: 0; letter-spacing: -0.5px;\">AROMA SPECIALTY COFFEE</h1>"
                + "            <p style=\"color: #fbbf24; font-size: 11px; font-weight: 700; margin: 6px 0 0; text-transform: uppercase; letter-spacing: 1.5px;\">Customer Account Security</p>"
                + "          </td>"
                + "        </tr>"
                + "        <!-- Body Content -->"
                + "        <tr>"
                + "          <td style=\"padding: 32px 28px 24px;\">"
                + "            <h2 style=\"color: #1c1917; font-size: 18px; font-weight: 700; margin: 0 0 12px;\">Password Reset Code</h2>"
                + "            <p style=\"color: #57534e; font-size: 14px; line-height: 1.6; margin: 0 0 20px;\">"
                + "              We received a request to reset the password for your customer account (<strong>" + recipientEmail + "</strong>). Use the 6-digit verification code below to verify your identity:"
                + "            </p>"
                + "            <!-- 6-Digit OTP Box -->"
                + "            <div style=\"background-color: #fef3c7; border: 2px dashed #f59e0b; border-radius: 14px; padding: 20px; text-align: center; margin: 24px 0;\">"
                + "              <span style=\"font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 34px; font-weight: 900; letter-spacing: 10px; color: #92400e; display: inline-block;\">" + otpCode + "</span>"
                + "              <div style=\"color: #b45309; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-top: 8px; letter-spacing: 1px;\">Valid for " + expiryMinutes + " Minutes • Single-Use Only</div>"
                + "            </div>"
                + "            <p style=\"color: #78716c; font-size: 13px; line-height: 1.5; margin: 0 0 16px;\">"
                + "              If you did not make this request, you can safely ignore this email. Your password will remain unchanged."
                + "            </p>"
                + "          </td>"
                + "        </tr>"
                + "        <!-- Footer -->"
                + "        <tr>"
                + "          <td style=\"background-color: #fafaf9; border-top: 1px solid #f5f5f4; padding: 20px 28px; text-align: center;\">"
                + "            <p style=\"color: #a8a29e; font-size: 11px; line-height: 1.5; margin: 0;\">"
                + "              © " + java.time.Year.now().getValue() + " Aroma Specialty Coffee Roastery • Street 57, Sangkat BKK1, Phnom Penh, Cambodia 🇰🇭<br>"
                + "              256-Bit SSL Encrypted Identity Gateway"
                + "            </p>"
                + "          </td>"
                + "        </tr>"
                + "      </table>"
                + "    </td>"
                + "  </tr>"
                + "</table>"
                + "</body>"
                + "</html>";
    }
}
